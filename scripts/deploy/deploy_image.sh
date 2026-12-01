#!/usr/bin/env bash
# 用指定镜像地址部署 vaultdock-web，并做健康与品牌核验。
#
# 用法：
#   bash deploy_image.sh registry.cn-shenzhen.aliyuncs.com/vaultdock/vaultdock:latest
#   bash deploy_image.sh ghcr.nju.edu.cn/lzc452/vaultdock:latest     # 国内镜像站
#
# 设计约束：
#   - 部署目录固定 /opt/karakeep，卷 karakeep_data 不动（改目录或项目名会挂到新空卷）
#   - 只重建 web，不动 chrome / meilisearch
#   - 每次改动前备份 compose 与 .env，回滚一条命令
set -euo pipefail

IMG="${1:?用法: deploy_image.sh <image-ref>}"
DIR=/opt/karakeep
STAMP=$(date +%Y%m%d-%H%M%S)
BACKUP="$DIR/backup-$STAMP"

cd "$DIR"

echo "== 1. 备份 =="
mkdir -p "$BACKUP"
cp -a docker-compose.yml .env "$BACKUP"/ 2>/dev/null || cp -a docker-compose.yml "$BACKUP"/
echo "   $BACKUP"

echo "== 2. 改写镜像地址 =="
python3 - "$IMG" <<'PY'
import re, sys
img = sys.argv[1]
p = "/opt/karakeep/docker-compose.yml"
s = open(p, encoding="utf-8").read()
new, n = re.subn(r"(?m)^(\s*)image:\s*\S*vaultdock\S*\s*$", r"\1image: " + img, s, count=1)
if n != 1:
    sys.exit("没找到 web 的 vaultdock 镜像行，中止")
open(p, "w", encoding="utf-8").write(new)
print("   " + [l for l in new.splitlines() if "image:" in l and "vaultdock" in l][0].strip())
PY

echo "== 3. 拉取 =="
docker pull "$IMG"

echo "== 4. 重建 web =="
docker compose up -d web

echo "== 5. 健康检查 =="
for i in $(seq 1 30); do
  code=$(curl -s -o /tmp/vd-health.json -w '%{http_code}' --max-time 3 http://127.0.0.1:3000/api/health || true)
  if [ "$code" = "200" ]; then
    echo "   $(cat /tmp/vd-health.json)"
    break
  fi
  sleep 3
  if [ "$i" = "30" ]; then
    echo "   超时。回滚：cp $BACKUP/docker-compose.yml $DIR/ && cd $DIR && docker compose up -d web"
    exit 1
  fi
done

echo "== 6. 核验 =="
curl -s --max-time 10 http://127.0.0.1:3000/signin -o /tmp/vd-signin.html
echo -n "   logo viewBox: "; grep -o 'viewBox="0 0 [0-9.]* [0-9.]*"' /tmp/vd-signin.html | head -1
echo -n "   扩展包可下载: "
curl -s -o /tmp/vd-ext.zip -w '%{http_code} %{size_download}B\n' http://127.0.0.1:3000/downloads/vaultdock-extension.zip

echo
echo "完成。回滚：cp $BACKUP/docker-compose.yml $DIR/ && cd $DIR && docker compose up -d web"
