/* Double-precision kernels for the offline solver. Linear-memory buffers are
   owned by the adapter. The browser supplies the four elementary functions. */
#define MATH(name) __attribute__((import_module("math"), import_name(#name)))
MATH(sin) double sine(double);
MATH(cos) double cosine(double);
MATH(exp) double exponential(double);
MATH(log) double logarithm(double);

static const double pi = 3.14159265358979323846;

/* Stage twiddles have the same indices for all shorter transforms. */
void fft_plan(int n, int *reverse, double *wr, double *wi) {
    reverse[0] = 0;
    for (int i = 1; i < n; ++i)
        reverse[i] = (reverse[i >> 1] >> 1) | ((i & 1) ? n >> 1 : 0);
    for (int half = 1; half < n; half *= 2) {
        double cr = cosine(-pi / half), ci = sine(-pi / half);
        double r = 1.0, v = 0.0;
        for (int j = 0; j < half; ++j) {
            wr[half + j] = r;
            wi[half + j] = v;
            double next = r * cr - v * ci;
            v = r * ci + v * cr;
            r = next;
        }
    }
}

void fft_run(int n, int shift, const int *reverse, const double *wr,
             const double *wi, double *restrict re, double *restrict im) {
    for (int i = 1; i < n; ++i) {
        int j = reverse[i] >> shift;
        if (i < j) {
            double r = re[i], v = im[i];
            re[i] = re[j]; im[i] = im[j];
            re[j] = r; im[j] = v;
        }
    }
    for (int half = 1; half < n; half *= 2) {
        for (int first = 0; first < n; first += 2 * half) {
            for (int j = 0; j < half; ++j) {
                int a = first + j, b = a + half;
                double c = wr[half + j], s = wi[half + j];
                double r = c * re[b] - s * im[b];
                double v = s * re[b] + c * im[b];
                re[b] = re[a] - r; im[b] = im[a] - v;
                re[a] += r; im[a] += v;
            }
        }
    }
}

/* This is the scaled associated Laguerre recurrence from coulombState.
   Use it for large arguments where exp(-t/2) can underflow on its own. */
static double scaled_radial(int n, double t, double normalization) {
    double previous = 0.0, current = 1.0, exponent = -t / 2;
    for (int j = 1; j < n; ++j) {
        if (__builtin_fabs(previous) > 1e100 || __builtin_fabs(current) > 1e100) {
            previous *= 1e-100;
            current *= 1e-100;
            exponent += logarithm(1e100);
        }
        double next = ((2*j - t)*current - j*previous) / j;
        previous = current;
        current = next;
    }
    if (exponent == -t/2 && t < 1000)
        return t * exponential(exponent) * current / normalization;
    double v = t * current / normalization;
    if (v == 0 || exponent == 0) return v;
    double magnitude = logarithm(__builtin_fabs(v)) + exponent;
    return __builtin_copysign(magnitude >= 709.782712893384 ? __DBL_MAX__ : exponential(magnitude), v);
}

/* Process neighboring positions together so LLVM can evaluate independent
   polynomial recurrences in SIMD lanes. Each overlap sums in mesh order. */
void coulomb_overlaps(int levels, int size, double radius, double dx,
                      const double *x, const double *re, const double *im,
                      double *out_re, double *out_im) {
    enum { width = 32 };
    int begin = 0, end = size;
    while (begin < end && re[begin] == 0 && im[begin] == 0) ++begin;
    while (end > begin && re[end - 1] == 0 && im[end - 1] == 0) --end;
    for (int n = 1; n <= levels; ++n) {
        double real = 0.0, imaginary = 0.0;
        double scale = n * radius, normalization = n * __builtin_sqrt(scale);
        for (int first = begin; first < end; first += width) {
            int length = end - first < width ? end - first : width;
            double t[width] = {0}, previous[width] = {0}, current[width];
            for (int k = 0; k < width; ++k) current[k] = 1.0;
            for (int k = 0; k < length; ++k) t[k] = 2*x[first + k] / scale;
            /* |L^{1}_{j-1}(t)| <= j exp(t/2) for t >= 0 (DLMF 18.14.8).
               Below this cutoff every intermediate value fits without rescaling. */
            if (t[0] >= 0 && t[length - 1] < 256) {
                for (int j = 1; j < n; ++j) {
                    for (int k = 0; k < width; ++k) {
                        double next = ((2*j - t[k])*current[k] - j*previous[k]) / j;
                        previous[k] = current[k];
                        current[k] = next;
                    }
                }
                for (int k = 0; k < length; ++k)
                    current[k] = t[k] * exponential(-t[k]/2) * current[k] / normalization;
            } else {
                for (int k = 0; k < length; ++k)
                    current[k] = scaled_radial(n, t[k], normalization);
            }
            for (int k = 0; k < length; ++k) {
                real += current[k] * re[first + k];
                imaginary += current[k] * im[first + k];
            }
        }
        out_re[n - 1] = real * dx;
        out_im[n - 1] = imaginary * dx;
    }
}

/* Sum each azimuthal component over energies in double precision. The
   polar projection then uses the four float channels of the GPU texture. */
typedef float rgba __attribute__((vector_size(16), aligned(4)));

void project_beam(int width, int count, int height, int modes, int bands,
                  const double *restrict waves, const double *restrict weights,
                  const double *restrict rows, const double *restrict phase,
                  double *restrict sums, rgba *restrict radial, rgba *restrict out) {
    const int size = width * count;
    double *re = sums, *im = re + width, *fr = im + width, *fi = fr + width;
    for (int m = 0; m < modes; ++m) {
        for (int l = m; l < count; ++l) {
            for (int r = 0; r < 4 * width; ++r) sums[r] = 0;
            for (int k = 0; k < bands; ++k) {
                const double *c = weights + 2 * ((k * modes + m) * count + l);
                const double a = c[0] * phase[2*k] - c[1] * phase[2*k+1];
                const double b = c[1] * phase[2*k] + c[0] * phase[2*k+1];
                if (__builtin_fabs(a) + __builtin_fabs(b) < 1e-14) continue;
                const double *u = waves + 3 * k * size + l * width;
                const double *v = u + size, *w = v + size;
                for (int r = 0; r < width; ++r) {
                    re[r] += a*u[r] - b*v[r];
                    im[r] += b*u[r] + a*v[r];
                    fr[r] += a*w[r];
                    fi[r] += b*w[r];
                }
            }
            for (int r = 0; r < width; ++r)
                radial[l*width+r] = (rgba){re[r], im[r], fr[r], fi[r]};
        }

        /* Reuse each polar factor across a strip of neighboring radii.
           Unrolling here keeps partial sums in registers across degrees. */
        for (int j = 0; j < height; ++j) {
            const double *row = rows + (m * height + j) * count;
            rgba *dest = out + (m * height + j) * width;
            int r = 0;
            for (; r + 8 <= width; r += 8) {
                rgba acc[8] = {0};
                for (int l = m; l < count; ++l) {
                    float f = (float)row[l];
                    #pragma clang loop unroll(full)
                    for (int i = 0; i < 8; ++i) acc[i] += f * radial[l*width+r+i];
                }
                for (int i = 0; i < 8; ++i) dest[r+i] = acc[i];
            }
            for (; r < width; ++r) {
                rgba value = {0};
                for (int l = m; l < count; ++l) value += (float)row[l] * radial[l*width+r];
                dest[r] = value;
            }
        }
    }
}
