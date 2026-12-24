"""Smoke test the production preview with Playwright and openpyxl."""
import os
from datetime import date
from pathlib import Path
from tempfile import TemporaryDirectory

from openpyxl import load_workbook
from playwright.sync_api import sync_playwright


def check(page):
    page.goto(os.getenv("BASE_URL", "http://127.0.0.1:4173"))
    page.set_default_timeout(5000)

    def click(text):
        page.get_by_text(text, exact=True).first.click()

    def fill(field, value):
        page.locator(f'[name="{field}"]').fill(value)

    def export():
        with page.expect_download() as download:
            click("Ekspor Excel")
        with TemporaryDirectory() as directory:
            path = Path(directory) / download.value.suggested_filename
            download.value.save_as(path)
            return load_workbook(path)

    def role(name):
        click("Ganti Peran")
        page.locator(".row").filter(has_text=name).first.click()
        click("Ekstrakurikuler")

    click("Ekstrakurikuler")
    click("Daftar ekskul")
    click("Tambah ekskul")
    fill("name", "Catur")
    fill("coach", "Rina")
    fill("practice", "Senin, 15.00")
    page.locator('[value="0"][type=checkbox]').check()
    page.locator('[value="2"][type=checkbox]').check()
    click("Simpan ekskul")
    page.get_by_label("Cari data").fill("Catur")
    clubs = export()
    assert clubs.sheetnames == ["Ekstrakurikuler", "Anggota"]
    assert clubs.worksheets[0].max_row == 2
    assert clubs["Anggota"].max_row == 3
    assert clubs["Anggota"]["B2"].value == "24001"

    click("Jadwal lomba")
    click("Tambah jadwal")
    fill("name", "Piala Catur")
    page.locator('[name=clubId]').select_option(label="Catur")
    fill("date", "2025-08-12")
    fill("venue", "Aula")
    fill("notes", "=1+1")
    click("Simpan jadwal")
    assert "Pilih minimal" in page.get_by_role("alert").inner_text()
    page.locator('[value="0"][type=checkbox]').check()
    page.locator('[value="2"][type=checkbox]').check()
    click("Simpan jadwal")
    page.get_by_label("Filter ekskul").select_option(label="Catur")
    schedule = export()
    assert schedule["Jadwal lomba"].max_row == 2
    assert schedule["Jadwal lomba"].auto_filter.ref == "A1:L2"
    assert schedule["Jadwal lomba"].freeze_panes == "A2"
    assert schedule["Jadwal lomba"]["D2"].value.date() == date(2025, 8, 12)
    assert schedule["Jadwal lomba"]["L2"].data_type == "s"
    assert schedule["Peserta"].max_row == 3
    page.locator("summary").filter(has_text="Piala Catur").click()
    click("Catat hasil")
    fill("result", "Juara 3")
    fill("certificate", "0001/CT")
    click("Simpan hasil")
    page.reload()
    click("Ekstrakurikuler")
    assert "Piala Catur" not in page.locator(".ek").inner_text()
    click("Riwayat kejuaraan")
    page.get_by_label("Dari tanggal").fill("2025-08-12")
    page.get_by_label("Sampai tanggal").fill("2025-08-11")
    assert page.get_by_text("Ekspor Excel").is_disabled()
    page.get_by_label("Sampai tanggal").fill("2025-08-12")
    results = export()
    assert results["Riwayat kejuaraan"].max_row == 2
    assert results["Riwayat kejuaraan"]["J2"].value == "Juara 3"
    assert results["Peserta"]["J3"].value == "0001/CT"
    assert results["Peserta"]["G3"].value == "Bima Saputra"
    role("Kepala Sekolah")
    assert page.get_by_text("Ekspor Excel").is_visible()
    assert not page.get_by_text("Tambah jadwal").count()
    role("Wali Kelas")
    click("Riwayat kejuaraan")
    page.locator("summary").filter(has_text="Piala Catur").click()
    assert "Raka Pratama" in page.locator(".ek").inner_text()
    assert "Bima Saputra" not in page.locator(".ek").inner_text()
    assert not page.get_by_text("Ekspor Excel").count()
    role("Orang Tua")
    click("Riwayat kejuaraan")
    page.locator("summary").filter(has_text="Piala Catur").click()
    assert "Raka Pratama" in page.locator(".ek").inner_text()
    assert "Bima Saputra" not in page.locator(".ek").inner_text()
    assert not page.get_by_text("Ekspor Excel").count()
    role("Admin Sekolah")
    page.set_viewport_size({"width": 360, "height": 800})
    for tab in ["Jadwal lomba", "Daftar ekskul", "Riwayat kejuaraan"]:
        click(tab)
        assert page.evaluate("document.documentElement.scrollWidth") == 360
    page.locator("summary").filter(has_text="Piala Catur").click()
    page.locator("details[open]").get_by_text("Edit").click()
    assert page.evaluate("document.documentElement.scrollWidth") == 360
    fill("result", "Juara 2")
    click("Simpan hasil")
    page.locator("summary").filter(has_text="Piala Catur").click()
    page.on("dialog", lambda dialog: dialog.accept())
    page.locator("details[open]").get_by_text("Hapus").click()
    assert "Piala Catur" not in page.locator(".ek").inner_text()


if __name__ == "__main__":
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=os.getenv("CHROMIUM"))
        page = browser.new_page(timezone_id="Asia/Jakarta")
        page.on("pageerror", lambda error: print(error))
        check(page)
        browser.close()
        print("Ekskul, jadwal, kejuaraan, hak akses dan ekspor Excel lulus.")
