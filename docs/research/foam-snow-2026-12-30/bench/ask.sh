#!/bin/zsh
# ask.sh <port+1> <file.js>: runs the file in the held page (as the body of an async function) and prints what it returns
curl -s -m ${T:-110} --data-binary "(async () => { $(cat ${2:-/dev/stdin}) })()" http://localhost:$1/eval
