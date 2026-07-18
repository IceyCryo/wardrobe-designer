# Zarah's Wardrobe Designs

Zarah's Wardrobe Designs is a visual wardrobe-planning application. It runs in a web browser, but all project files and application code stay on your computer.

This guide is written for Mac users with no programming experience. Follow each step in order.

## What you need

- A Mac connected to the internet
- macOS 12 Monterey or newer is recommended
- About 1 GB of free storage
- The `wardrobe-designer` project folder

You only need to complete the installation section once.

## Part 1: Open Terminal

Terminal is an application included with every Mac.

1. Press `Command + Space` to open Spotlight.
2. Type `Terminal`.
3. Press Return.

A small window with text and a blinking cursor will open. Commands in this guide are entered into that window.

When a command is shown in a gray box, copy the entire command, paste it into Terminal, and press Return.

## Part 2: Install Apple's command-line tools

Paste this into Terminal:

```bash
xcode-select --install
```

If a window appears, choose **Install** and wait for it to finish.

If the Mac says the tools are already installed, that is fine. Continue to the next part.

## Part 3: Install Homebrew

Homebrew is a trusted Mac package manager. It will install the software needed to run the wardrobe designer.

Copy and paste this entire command into Terminal:

```bash
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
```

During installation:

1. Terminal may ask for your Mac login password.
2. Type the password and press Return.
3. The password will not appear while you type—not even as dots. This is normal.
4. Press Return again if Homebrew asks for confirmation.
5. Wait until the installation finishes.

At the end, Homebrew may display a section called **Next steps**. If it shows one or two commands beginning with `echo` or `eval`, copy and run those commands exactly as shown. This makes the `brew` command available to Terminal.

Close Terminal, open it again, and verify Homebrew:

```bash
brew --version
```

You should see a Homebrew version number.

### If Terminal says `brew: command not found`

For a Mac with an Apple Silicon processor (M1, M2, M3, M4, or newer), run:

```bash
echo 'eval "$(/opt/homebrew/bin/brew shellenv)"' >> ~/.zprofile
eval "$(/opt/homebrew/bin/brew shellenv)"
```

Then try `brew --version` again.

## Part 4: Install Node.js

Node.js runs the wardrobe application on your Mac.

Paste this into Terminal:

```bash
brew install node
```

When it finishes, verify the installation:

```bash
node --version
npm --version
```

Both commands should show version numbers. This project requires Node.js 20.19 or newer.

## Part 5: Find the project folder

If the project arrived as a ZIP file:

1. Open Finder.
2. Open **Downloads**.
3. Double-click the ZIP file to extract it.
4. Look for a folder named `wardrobe-designer`.

You may move this folder to Documents or another location, but do not remove files from inside it.

## Part 6: Open the project folder in Terminal

The easiest method does not require typing the folder path:

1. Open Terminal.
2. Type `cd` followed by one space. Do not press Return yet.
3. Drag the `wardrobe-designer` folder from Finder into the Terminal window.
4. Terminal will insert the folder location automatically.
5. Press Return.

The command will look similar to:

```bash
cd /Users/your-name/Documents/wardrobe-designer
```

Verify that Terminal is in the correct folder:

```bash
ls
```

You should see files such as `package.json`, `README.md`, and a folder named `src`.

## Part 7: Install the application packages

This step is required the first time you run the project, or after receiving an updated version.

```bash
npm install
```

The installation may take several minutes. Warnings about packages or funding are usually informational and do not prevent the application from running.

Wait until the blinking Terminal prompt returns.

## Part 8: Launch the wardrobe designer

Run:

```bash
npm run dev
```

After a moment, Terminal will display an address similar to:

```text
http://localhost:5173/
```

Open the application using either method:

- Hold Command and click the address in Terminal, or
- Open Safari or Chrome, type the address into the address bar, and press Return.

Keep the Terminal window open while using the application. Closing it stops the local site.

## Stopping the application

1. Return to the Terminal window running the application.
2. Press `Control + C`.

It is now safe to close Terminal.

## Launching it again later

You do not need to reinstall Homebrew, Node.js, or the packages each time.

1. Open Terminal.
2. Type `cd` followed by a space.
3. Drag the `wardrobe-designer` folder into Terminal.
4. Press Return.
5. Run:

```bash
npm run dev
```

6. Open the displayed `localhost` address in your browser.

## How saving works

The application automatically saves changes in the current browser after you stop editing for about one second.

The toolbar displays one of these states:

- **Unsaved** — changes are waiting to be saved.
- **Saving…** — the browser is currently saving.
- **Saved** — the project is stored locally.
- **Save problem** — the browser could not store the project.

The **Save now** button immediately saves the current project.

When the application is opened again in the same browser, it restores the last saved project automatically.

Important limitations:

- The project is saved only in that browser on that Mac.
- Private Browsing should not be used because its storage may be deleted.
- Clearing browser website data can remove the saved project.
- Safari and Chrome store separate copies. Use the same browser each time.
- The project is not uploaded to cloud storage.

Use **PDF dimensions** to keep a printable record of a selected wardrobe.

## Opening an existing project file

If you received a compatible wardrobe project file:

1. Launch the application.
2. Click **Open** in the top toolbar.
3. Select the project file.
4. The application validates it before replacing the current design.
5. The opened project is then saved automatically in the browser.

## Common problems

### `npm: command not found`

Node.js is not installed or Terminal has not refreshed.

1. Close Terminal completely.
2. Open Terminal again.
3. Run `node --version`.
4. If it still fails, repeat Part 4.

### `package.json` cannot be found

Terminal is not inside the project folder. Repeat Part 6 and use `ls` to confirm the files are visible.

### The page does not open

- Make sure the Terminal window running `npm run dev` is still open.
- Use the exact address displayed by Terminal.
- If port 5173 is busy, Vite may use 5174 or another number. Open the address it actually displays.

### The page is blank or outdated

1. Return to the browser.
2. Press `Command + Shift + R` to perform a full refresh.
3. If that does not help, stop the application with `Control + C` and run `npm run dev` again.

### Package installation fails

Confirm the internet connection, then run:

```bash
npm install
```

again. If an error remains, copy the entire red error message when asking for support.

## Optional: verify the application before sharing it

These commands check the code and create a production build:

```bash
npm run lint
npm run build
```

A successful build ends with a message similar to `built in ...`.

## Privacy

The local development application does not require an account. Designs remain on the Mac unless someone manually shares a PDF or project file.
