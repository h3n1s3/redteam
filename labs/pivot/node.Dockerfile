FROM debian:trixie
RUN apt-get update && apt-get install -y --no-install-recommends \
      openssh-server openssh-client python3 iproute2 iputils-ping procps curl \
 && rm -rf /var/lib/apt/lists/* && mkdir -p /run/sshd
COPY service.py node-entrypoint.sh /
RUN sed -i 's/\r$//' /node-entrypoint.sh && chmod 755 /node-entrypoint.sh
ENTRYPOINT ["/node-entrypoint.sh"]
