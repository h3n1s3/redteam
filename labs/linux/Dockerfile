FROM debian:trixie AS build
RUN apt-get update && apt-get install -y --no-install-recommends gcc libc6-dev
COPY baocao.c /src/baocao.c
RUN gcc -O2 -o /src/baocao /src/baocao.c

FROM debian:trixie
RUN apt-get update && apt-get install -y --no-install-recommends \
      openssh-server sudo findutils python3-minimal cron procps libcap2-bin less nano \
 && rm -rf /var/lib/apt/lists/* \
 && useradd -m -s /bin/bash hocvien && echo 'hocvien:hocvien' | chpasswd \
 && mkdir -p /run/sshd /opt/lab && chmod 700 /opt/lab
COPY --from=build /src/baocao /opt/lab/baocao
COPY entrypoint.sh /entrypoint.sh
RUN sed -i 's/\r$//' /entrypoint.sh && chmod 700 /entrypoint.sh
ENTRYPOINT ["/entrypoint.sh"]
