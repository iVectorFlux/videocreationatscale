# Source this file in bash or zsh from the project root.
export PATH="$PWD/.local/bin:$PATH"
if [ ! -d node_modules/playwright ] && [ -d "$HOME/Zawvee/node_modules/playwright" ]; then
  export NODE_PATH="$HOME/Zawvee/node_modules${NODE_PATH:+:$NODE_PATH}"
  export CHROME=1
fi
