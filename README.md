## Vim Mode

Adds Vim-style navigation and multi-line editing for ChannelTextArea, with mode display, counts, j/k scroll toggle — plus app-wide Vimium-style link hints.

<img width="961" height="248" alt="image" src="https://github.com/user-attachments/assets/cadceba3-24d2-4597-b896-accc9d5f642e" />

- Cursor movement (`h` `j` `k` `l`, `w` `b`, `gg` `G`, `0` `$`)
- Word + line actions (`iw` `aw`, `dd` `yy` `cc` `o` `f/F<char>`)
- Clipboard + undo (`y` `p` `P` `u` `x`) + case toggle (`~`)
- Modes: `Normal` / `Insert` / `Visual` (`Esc` `i` `v`)
- Search Messages (`/`) and Open Quick Switcher (`go`)
- Count support (`5w`, `3x`, etc.)
- Toggle `j`/`k`: scroll chat <-> move cursor
- **Link hints (fork addition):** press `f` anywhere outside an input to overlay
  Vimium-style labels on every visible clickable element (buttons, links,
  channels, servers, menu items); type the label to click it. `Backspace`
  un-types, `Esc` dismisses. Works app-wide with zero Discord patches, so it
  survives client updates. Toggle it in the plugin settings.

## Installation

Vencord requires building from source to use custom plugins.

Follow the official [setup guide](https://docs.vencord.dev/installing/custom-plugins/)  

1. Go to your `src/userplugins` folder  
2. Clone command
   ```sh
   git clone https://github.com/jitumaatgit/vim-mode/
   ```
   (fork of [pk-vishnu/vimMode](https://github.com/pk-vishnu/vim-mode) with link hints)
