# Locate a matching Kotlin/JS compiler and standard library.
if [[ -z ${KOTLIN_HOME:-} ]]; then
  if compiler=$(command -v kotlinc-js); then
    KOTLIN_HOME=$("${PYTHON:-python3}" -c 'from pathlib import Path; import sys; print(Path(sys.argv[1]).resolve().parents[1])' "$compiler")
  else
    for idea in "$HOME/Applications/IntelliJ IDEA.app/Contents" "/Applications/IntelliJ IDEA.app/Contents"; do
      if [[ -x "$idea/plugins/Kotlin/kotlinc/bin/kotlinc-js" ]]; then
        KOTLIN_HOME="$idea/plugins/Kotlin/kotlinc"
        export JAVA_HOME=${JAVA_HOME:-"$idea/jbr/Contents/Home"}
        break
      fi
    done
  fi
fi
: "${KOTLIN_HOME:?Set KOTLIN_HOME to a Kotlin/JS compiler distribution}"
export KOTLIN_HOME
