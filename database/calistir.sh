#!/usr/bin/env bash
# Mac/Linux (Docker'daki SQL Server için). Kullanım: SA_PASSWORD='Sifre123!' ./calistir.sh
set -e
SERVER="${SERVER:-localhost}"
OPTS="-S $SERVER -U sa -P $SA_PASSWORD -C -b -f 65001"

echo "EkoAgDB kuruluyor..."
sqlcmd $OPTS -i 00_olustur.sql
for f in 01_tablolar 02_alter_v2 03_konum_unique 03_triggerlar 04_mama_noktasi_unique 04_viewlar 05_procedurelar 06_seed; do
  sqlcmd $OPTS -d EkoAgDB -i "$f.sql"
done
echo "EkoAgDB başarıyla kuruldu. API'yi yeniden başlatmayı unutmayın."
