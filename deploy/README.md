# Auto-update on a server

These files keep a self-hosted copy of the quiz up to date. Every 15 minutes the server pulls `ghcr.io/ranjithvenkatesh/dosha:main` and, if the image changed, restarts the container with `docker compose up -d`. When nothing changed, the running container is left alone.

| File                   | What it is                                                                          |
| ---------------------- | ----------------------------------------------------------------------------------- |
| `docker-compose.yml`   | Runs the quiz on port 8080, reachable only from the server itself (for your proxy). |
| `dosha-update.sh`      | Pulls the image and restarts the container if it changed.                           |
| `dosha-update.service` | systemd unit that runs the script once.                                             |
| `dosha-update.timer`   | systemd timer that runs the service every 15 minutes.                               |

## Install (systemd)

Run these as root on the server, from a copy of this folder.

```sh
# 1. The compose file. Skip this if you already run the quiz with compose;
#    then set DOSHA_DIR in dosha-update.service to that folder.
#    If the quiz runs today from a plain "docker run", remove that container
#    first (docker rm -f dosha) so the port is free.
mkdir -p /opt/apps/dosha-quiz
cp docker-compose.yml /opt/apps/dosha-quiz/
(cd /opt/apps/dosha-quiz && docker compose up -d)

# 2. The script, service and timer
install -m 755 dosha-update.sh /usr/local/bin/dosha-update.sh
cp dosha-update.service dosha-update.timer /etc/systemd/system/
systemctl daemon-reload
systemctl enable --now dosha-update.timer

# 3. Check it
systemctl start dosha-update.service      # run once now
journalctl -u dosha-update.service -n 20  # see what it did
systemctl list-timers dosha-update.timer  # see when it runs next
```

If the service in your `docker-compose.yml` is not called `dosha`, add `Environment=DOSHA_SERVICE=<name>` to `dosha-update.service`.

## Install (cron instead of systemd)

```sh
install -m 755 dosha-update.sh /usr/local/bin/dosha-update.sh
echo '*/15 * * * * root DOSHA_DIR=/opt/apps/dosha-quiz /usr/local/bin/dosha-update.sh >> /var/log/dosha-update.log 2>&1' \
  > /etc/cron.d/dosha-update
```

## Stop auto-updates

```sh
systemctl disable --now dosha-update.timer   # systemd
rm /etc/cron.d/dosha-update                  # cron
```

## Track releases instead of main

`main` changes every time code is merged. To update only when a release is published, change the image in `docker-compose.yml` to `ghcr.io/ranjithvenkatesh/dosha:latest` (newest release) or a minor line such as `:1.0` (bug fixes only). The script works the same with any tag.
