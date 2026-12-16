# Kevin puzzle box: Raspberry Pi info sheet

Every block says where to run it:

- **PC (PowerShell)**: on your Windows PC
- **Pi (SSH)**: in an SSH window connected to the Pi (the prompt starts with `mauriceh@mh-clanker`)

Never mix them up: a command pasted in the wrong window runs on the wrong computer.

## 0. One-time setup in PowerShell

Run this at the start of every PowerShell session. All commands below use these two variables.

**PC (PowerShell)**

```powershell
$PROJ = "C:\Users\mauri\Desktop\artvelde\imd-1\dps1\opdracht\svv-werkstuk"
$PI   = "mauriceh@mh-clanker.local"
```

If `mh-clanker.local` is not found, use the Pi's IP address instead (get it with `hostname -I` on the Pi), for example `$PI = "mauriceh@192.168.1.50"`.

### Log in without typing the password every time (optional, do once)

**PC (PowerShell)**

```powershell
ssh-keygen -t ed25519
type $env:USERPROFILE\.ssh\id_ed25519.pub | ssh $PI "mkdir -p ~/.ssh && cat >> ~/.ssh/authorized_keys && chmod 700 ~/.ssh && chmod 600 ~/.ssh/authorized_keys"
```

Press Enter at every question of `ssh-keygen`. The second command asks for your Pi password one last time.

## 1. Connect to the Pi

**PC (PowerShell)**

```powershell
ssh $PI
```

Leave the SSH session with `exit`.

## 2. Put your project on the Pi (add or update)

### 2a. Everything at once (use this by default)

**PC (PowerShell)**

```powershell
# 1. Build the web UI
cd "$PROJ\pi\web"
npm run build

# 2. Pack the project (without heavy folders) and upload it
cd (Split-Path $PROJ)
tar --exclude=node_modules --exclude=.venv --exclude=.git --exclude=__pycache__ -czf svv-werkstuk.tar.gz svv-werkstuk
scp svv-werkstuk.tar.gz "${PI}:~/"

# 3. Unpack on the Pi and restart the server
ssh -t $PI "tar -xzf ~/svv-werkstuk.tar.gz -C ~/ && rm ~/svv-werkstuk.tar.gz && sudo systemctl restart kevin-server.service"
```

Then reload the screen on the Pi: reboot (`ssh -t $PI "sudo reboot"`), or press F5 if a keyboard is plugged into the Pi.

Notes:

- The Pi keeps its own `.venv` folder. The archive does not contain one, so it is never overwritten.
- The archive also overwrites `pi/server/data/teams.json`. Once the game saves real teams there, back that file up first (section 7) or add `--exclude=svv-werkstuk/pi/server/data` to the `tar` command.

### 2b. Python packages changed (`requirements.txt`)

**Pi (SSH)**

```bash
~/svv-werkstuk/.venv/bin/python -m pip install -r ~/svv-werkstuk/pi/server/requirements.txt
sudo systemctl restart kevin-server.service
```

The Pi needs internet for this (your home Wi-Fi is fine).

### 2c. Only the web UI changed

**PC (PowerShell)**

```powershell
cd "$PROJ\pi\web"
npm run build
ssh $PI "rm -rf ~/svv-werkstuk/pi/web/dist"
scp -r "$PROJ\pi\web\dist" "${PI}:~/svv-werkstuk/pi/web/"
```

Reload the screen afterwards (reboot, or F5 with a keyboard). No server restart is needed.

### 2d. Only `main.py` changed

**PC (PowerShell)**

```powershell
scp "$PROJ\pi\server\main.py" "${PI}:~/svv-werkstuk/pi/server/"
ssh -t $PI "sudo systemctl restart kevin-server.service"
```

Do not use `scp -r` on the whole `server` folder: your PC has a Windows `.venv` inside it that must not end up on the Pi.

### 2e. Check what is on the Pi

**Pi (SSH)**

```bash
ls -la ~/svv-werkstuk
ls -la ~/svv-werkstuk/pi/web/dist
cat ~/svv-werkstuk/pi/server/requirements.txt
```

## 3. Test the Arduino and its buttons

The firmware (`firmware/buttons-controller`) prints one word per press. Each button connects its pin to GND.

| Digital pin | Prints |
|---|---|
| 2 | `undo` |
| 3 | `a1` |
| 4 | `a2` |
| 5 | `a3` |
| 6 | `ok` |

### 3a. Does the Pi see the Arduino?

**Pi (SSH)**

```bash
ls /dev/ttyACM*
ls -l /dev/serial/by-id/
lsusb
sudo dmesg | tail -n 20
```

You should see `/dev/ttyACM0` and a name containing `Arduino_UNO_WiFi_R4`. If not: try another USB cable (many cables only charge) or another USB port.

### 3b. What does the Arduino send? (raw test, without the game)

Stop the server first so nothing else reads the port.

**Pi (SSH)**

```bash
sudo systemctl stop kevin-server.service
stty -F /dev/ttyACM0 115200 raw -echo
timeout 20 cat /dev/ttyACM0
```

Press the buttons within 20 seconds. You should see `undo`, `a1`, `a2`, `a3` and `ok`. When you are done:

```bash
sudo systemctl start kevin-server.service
```

### 3c. Does the server receive the presses?

**Pi (SSH)**

```bash
journalctl -u kevin-server.service -f
```

Press a button. You should see `button: a1` (or the action of the button you pressed). Leave with Ctrl+C.

The first line after a restart must say `Serial connected on /dev/ttyACM0`. If it says `Serial input disabled`, the `SERIAL_PORT` setting is missing (section 5).

### 3d. Test the screen without the Arduino

Send a fake button press to the server. Actions: `undo`, `a1`, `a2`, `a3`, `ok`.

**Pi (SSH)**

```bash
curl -X POST http://localhost:8000/fake/a1
```

**PC (PowerShell)**: the same, from your own computer

```powershell
curl.exe -X POST http://mh-clanker.local:8000/fake/a1
```

If the screen reacts to this but not to the real button, the problem is between the Arduino and the server. If it does not react at all, the problem is the server or the page.

### 3e. Read the port with pyserial (the same library the server uses)

Stop the server first.

**Pi (SSH)**

```bash
sudo systemctl stop kevin-server.service
~/svv-werkstuk/.venv/bin/python -c "import serial; s=serial.Serial('/dev/ttyACM0',115200,timeout=10); print(s.readline())"
sudo systemctl start kevin-server.service
```

Press a button within 10 seconds. Expected output: `b'a1\r\n'`.

### 3f. Which program is using the port?

**Pi (SSH)**

```bash
sudo fuser -v /dev/ttyACM0
```

If the command is not found: `sudo apt install -y psmisc`.

### 3g. Upload new firmware

Do this from your **PC** with the Arduino IDE (not from the Pi): plug the Arduino into the PC, choose board and port, click Upload. In the Serial Monitor (115200 baud) every press should print its action. Close the Serial Monitor afterwards, then plug the Arduino back into the Pi.

## 4. See the game from your PC

Open this in your PC browser (the Pi and the PC must be on the same Wi-Fi):

```
http://mh-clanker.local:8000
```

## 5. The server (systemd service)

**Pi (SSH)**

```bash
# Is it running?
systemctl status kevin-server.service --no-pager

# Logs
journalctl -u kevin-server.service -f                 # live, Ctrl+C to leave
journalctl -u kevin-server.service -n 50 --no-pager   # last 50 lines
journalctl -u kevin-server.service -b --no-pager      # everything since the last boot

# Start, stop, restart
sudo systemctl start kevin-server.service
sudo systemctl stop kevin-server.service
sudo systemctl restart kevin-server.service

# Start at boot on/off
sudo systemctl enable kevin-server.service
sudo systemctl disable kevin-server.service

# Show the full service definition and its settings
systemctl cat kevin-server.service
systemctl show kevin-server.service -p Environment
```

`systemctl show ... -p Environment` must list `SERIAL_PORT=/dev/ttyACM0`. If it does not, set it again:

```bash
sudo mkdir -p /etc/systemd/system/kevin-server.service.d
sudo tee /etc/systemd/system/kevin-server.service.d/serial.conf > /dev/null << 'EOF'
[Service]
Environment=SERIAL_PORT=/dev/ttyACM0
EOF
sudo systemctl daemon-reload
sudo systemctl restart kevin-server.service
```

If the Arduino ever shows up as `/dev/ttyACM1`, change the number in that file. The path `/dev/serial/by-id/usb-Arduino_UNO_WiFi_R4_CMSIS-DAP_E072A1E25530-if01` always points to this Arduino and can be used instead.

Run the server by hand (to see errors directly):

```bash
sudo systemctl stop kevin-server.service
cd ~/svv-werkstuk/pi/server
SERIAL_PORT=/dev/ttyACM0 ~/svv-werkstuk/.venv/bin/python main.py
```

Stop it with Ctrl+C, then `sudo systemctl start kevin-server.service`.

## 6. Screen, browser and touch

**Pi (SSH)**

```bash
# The command that starts the fullscreen browser at boot
cat ~/.config/labwc/autostart

# Close the fullscreen browser (it does not restart until the next reboot)
pkill chromium

# Touch settings (touch is disabled in this file)
cat ~/.config/labwc/rc.xml
```

Turn touch back on:

```bash
cp ~/.config/labwc/rc.xml.bak ~/.config/labwc/rc.xml
sudo reboot
```

Screen sleep is already turned off. To change it: `sudo raspi-config nonint do_blanking 0` (sleep on) or `sudo raspi-config nonint do_blanking 1` (sleep off).

## 7. Back up and copy files from the Pi

**PC (PowerShell)**

```powershell
# Back up the saved teams
scp "${PI}:~/svv-werkstuk/pi/server/data/teams.json" "$PROJ\pi\server\data\teams.json.bak"

# Copy the whole project from the Pi to your Desktop (as one archive, without the Pi's .venv)
ssh $PI "tar --exclude=.venv --exclude=__pycache__ -czf ~/svv-from-pi.tar.gz -C ~ svv-werkstuk"
scp "${PI}:~/svv-from-pi.tar.gz" "$env:USERPROFILE\Desktop\"
ssh $PI "rm ~/svv-from-pi.tar.gz"
```

## 8. Restart, shut down, health

**Pi (SSH)**

```bash
sudo reboot            # restart
sudo shutdown now      # shut down (always do this before cutting the power)

hostname -I            # IP address
uptime                 # time since boot
vcgencmd measure_temp  # temperature
vcgencmd get_throttled # power check: throttled=0x0 means fine, anything else means under-voltage or throttling
df -h /                # free disk space
free -h                # memory
```

Test offline behaviour (the finished box has no internet). This cuts your SSH connection, so run it on the Pi itself with a keyboard, or accept that SSH drops:

```bash
nmcli radio wifi off   # Wi-Fi off, then reboot and check that the game still starts
nmcli radio wifi on    # Wi-Fi on again
```

## 9. Where things live on the Pi

```
/home/mauriceh
┣ svv-werkstuk
┃ ┣ .venv                         Python packages (made on the Pi)
┃ ┗ pi
┃   ┣ server                      main.py, requirements.txt
┃   ┗ web
┃     ┗ dist                      built web UI that the server shows
┗ .config
  ┗ labwc
    ┣ autostart                   starts the fullscreen browser
    ┣ rc.xml                      settings (touch disabled)
    ┗ rc.xml.bak                  backup of rc.xml from before touch was disabled
```

```
/etc/systemd/system
┣ kevin-server.service            starts the server at boot
┗ kevin-server.service.d
  ┗ serial.conf                   sets SERIAL_PORT=/dev/ttyACM0
```

## 10. Quick troubleshooting

| What you see | What to check |
|---|---|
| Black or empty screen after boot | `systemctl status kevin-server.service --no-pager` and the last log lines (section 5). The browser only opens once the server answers. |
| `ModuleNotFoundError: No module named '...'` in the log | Install the missing package (section 2b) and add it to `requirements.txt` on the PC as well. The pip name can differ from the import name (`serial` comes from `pyserial`). |
| Buttons do nothing, log says `Serial input disabled` | `SERIAL_PORT` is not set (section 5). |
| Log says `Serial problem ... retrying in 3s` | Arduino not found or the port is busy: sections 3a and 3f. Check the USB cable. |
| Screen reacts to `curl .../fake/a1` but not to the real button | Arduino to server: sections 3b, 3c and 3e. |
| Old screen after an upload | Reload the browser (reboot, or F5 with a keyboard) and check that you rebuilt with `npm run build` before packing. |
| `ssh` says the host is not found | Use the IP address instead of `mh-clanker.local`. |
| `Permission denied` on `/dev/ttyACM0` | Your user must be in the `dialout` group: `groups` should list it. If not: `sudo usermod -aG dialout $USER`, then log out and in. |