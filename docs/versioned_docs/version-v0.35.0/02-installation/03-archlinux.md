---
sidebar_label: "Arch Linux"
---

# Install VaultDock on Arch Linux

## Installation

> [VaultDock on AUR](https://aur.archlinux.org/packages/karakeep) is not maintained by the vaultdock official.

1. Install vaultdock

    ```shell
    paru -S vaultdock
    ```

2. (**Optional**) Install optional dependencies

    ```shell
    # vaultdock-cli: vaultdock cli tool
    paru -S vaultdock-cli

    # ollama: for automatic tagging
    sudo pacman -S ollama

    # yt-dlp: for download video
    sudo pacman -S yt-dlp
    ```

    You can use Open-AI instead of `ollama`. If you use `ollama`, you need to download the ollama model. Please refer to: [https://ollama.com/library](https://ollama.com/library).

3. Set up

    Environment variables can be set in `/etc/vaultdock/vaultdock.env` according to [configuration page](../03-configuration/01-environment-variables.md). **The environment variables that are not specified in `/etc/vaultdock/vaultdock.env` need to be added by yourself.**

4. Enable service

    ```shell
    sudo systemctl enable --now vaultdock.target
    ```

    Then visit `http://localhost:3000` and you should be greated with the sign in page.

## Services and Ports

`vaultdock.target` include 3 services: `vaultdock-web.service`, `vaultdock-works.service`, `vaultdock-browser.service`.

- `vaultdock-web.service`: Provide vaultdock webui service, uses `3000` port by default.

- `vaultdock-workers.service`: Provide vaultdock workers service, no port.

- `vaultdock-browser.service`: Provide browser headless service, uses `9222` port by default.

Now `vaultdock` depends on `meilisearch`, and `vaultdock-workers.service` wants `meilisearch.service`, starting `vaultdock.target` will start `meilisearch.service` at the same time.

## How to Migrate from Hoarder to VaultDock

The PKGBUILD has been fully updated to replace all references to `hoarder` with `vaultdock`. If you want to preserve your existing `hoarder` data during the upgrade, please follow the steps below:

**1. Stop the old services**

```shell
sudo systemctl stop hoarder-web.service hoarder-worker.service hoarder-browser.service
sudo systemctl disable --now hoarder.target
```

**2. Uninstall Hoarder**  
After uninstalling, you can manually remove the old `hoarder` user and group if needed.
```shell
paru -R hoarder
```

**3. Rename the old data directory**
```shell
sudo mv /var/lib/hoarder /var/lib/vaultdock
```

**4. Install VaultDock**
```shell
paru -S vaultdock
```

**5. Fix ownership of the data directory**
```shell
sudo chown -R vaultdock:vaultdock /var/lib/vaultdock
```

**6. Set VaultDock**  
Edit `/etc/vaultdock/vaultdock.env` according to [configuration page](../03-configuration/01-environment-variables.md). **The environment variables that are not specified in `/etc/vaultdock/vaultdock.env` need to be added by yourself.**

Or you can copy old hoarder env file to vaultdock:
```shell
sudo cp -f /etc/hoarder/hoarder.env /etc/vaultdock/vaultdock.env
```

**7. Start VaultDock**
```shell
sudo systemctl enable --now vaultdock.target
```
