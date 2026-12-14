@echo off
chcp 65001 >nul
setlocal

rem Windows kimlik doğrulaması için varsayılan ayar.
rem SQL kullanıcısı/Docker için şu iki satırı kullanın:
rem   set AUTH=-U sa -P SIFRENIZ
set SERVER=localhost
set AUTH=-E
set OPTS=-S %SERVER% %AUTH% -C -b -f 65001

echo EkoAgDB kuruluyor...
sqlcmd %OPTS% -i 00_olustur.sql              || goto hata
sqlcmd %OPTS% -d EkoAgDB -i 01_tablolar.sql    || goto hata
sqlcmd %OPTS% -d EkoAgDB -i 02_alter_v2.sql    || goto hata
sqlcmd %OPTS% -d EkoAgDB -i 03_konum_unique.sql   || goto hata
sqlcmd %OPTS% -d EkoAgDB -i 03_triggerlar.sql  || goto hata
sqlcmd %OPTS% -d EkoAgDB -i 04_mama_noktasi_unique.sql  || goto hata
sqlcmd %OPTS% -d EkoAgDB -i 04_viewlar.sql     || goto hata
sqlcmd %OPTS% -d EkoAgDB -i 05_procedurelar.sql || goto hata
sqlcmd %OPTS% -d EkoAgDB -i 06_seed.sql        || goto hata

echo.
echo EkoAgDB basariyla kuruldu. API'yi yeniden baslatmayi unutmayin.
exit /b 0

:hata
echo.
echo HATA: yukaridaki mesaja bakin. Kurulum durduruldu.
exit /b 1
