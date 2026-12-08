"""
Module: packages/mago-kit-ui/tests/unit/test_p2_adapters.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

from adapters.binary import BinaryAdapter, BinaryAdapterRegistry, parse_elf_header
from adapters.firmware import FirmwareAdapter, FirmwareAdapterRegistry
from adapters.malware import SandboxConnector, SandboxRegistry
from adapters.mobile import MobileAdapter, MobileAdapterRegistry
from adapters.wireless import WirelessAdapter, WirelessAdapterRegistry


def test_mobile_adapter_contract():
    class A(MobileAdapter):
        name="androguard"
        tool="androguard"
        mode="external-adapter"
        def build_command(self, action, target, **kw):
            return super().build_command(action, target, **kw)
    reg=MobileAdapterRegistry()
    reg.register(A())
    cmd=reg.build("androguard","manifest","app.apk")
    assert cmd.mode=="external-adapter" and cmd.argv[-1]=="app.apk"


def test_binary_native_and_adapter():
    elf=b"\x7fELF"+b"\x02\x01\x01" + b"\x00"*9
    meta=parse_elf_header(elf)
    assert meta["format"]=="elf" and meta["bits"]==64
    class Bin(BinaryAdapter):
        name="binwalk"
        tool="binwalk"
        mode="external-adapter"
        def build_command(self, action, target, **kw):
            return super().build_command(action, target, **kw)
    reg=BinaryAdapterRegistry()
    reg.register(Bin())
    assert reg.build("binwalk","scan","fw.bin").tool=="binwalk"


def test_malware_connector_boundary():
    class C(SandboxConnector):
        name="cape"
        tool="cape-api"
        mode="connector-only"
        def submit_contract(self, sample: str):
            return {"sample": sample, "connector": self.name, "mode": self.mode}
    reg=SandboxRegistry()
    reg.register(C())
    assert reg.get("cape").submit_contract("x")["mode"]=="connector-only"


def test_wireless_firmware_external_only():
    class W(WirelessAdapter):
        name="aircrack"
        tool="aircrack-ng"
        mode="external-only"
        def build_command(self, action, target, **kw):
            return super().build_command(action, target, **kw)
    class F(FirmwareAdapter):
        name="binwalk-fw"
        tool="binwalk"
        mode="external-only"
        def build_command(self, action, target, **kw):
            return super().build_command(action, target, **kw)
    wr=WirelessAdapterRegistry()
    wr.register(W())
    fr=FirmwareAdapterRegistry()
    fr.register(F())
    assert wr.build("aircrack","capture","wlan0mon").mode=="external-only"
    assert fr.build("binwalk-fw","extract","fw.bin").mode=="external-only"
