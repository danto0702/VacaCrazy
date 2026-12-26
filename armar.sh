#!/usr/bin/env bash
# Une las fuentes de src/ en el juego de un solo archivo.
set -euo pipefail
cd "$(dirname "$0")/src"
D=../vacas_locas_abrego.html
{ cat cabeza.html; for f in sim render mundo personajes audio red app; do echo '<script>'; [ $f = sim ] || echo '"use strict";'; cat $f.js; echo '</script>'; done; echo '</body>'; echo '</html>'; } > $D
wc -c $D
