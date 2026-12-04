import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SettingsSection } from "@/components/admin/settings-section";
import { features } from "@/lib/features";
import { DAY_KEYS, getSettings } from "@/lib/settings";

export const metadata = { title: "Pengaturan" };

export const instant = false;

const dayLabels: Record<string, string> = {
  monday: "Senin",
  tuesday: "Selasa",
  wednesday: "Rabu",
  thursday: "Kamis",
  friday: "Jumat",
  saturday: "Sabtu",
  sunday: "Minggu",
};

const savedLabels: Record<string, string> = {
  contact: "Kontak",
  hours: "Jam operasional",
  links: "Tautan eksternal",
  seasonal: "Mode musiman",
  capacity: "Kapasitas",
  legal: "Legalitas",
  payments: "Pembayaran",
};

const paymentOptions = [
  { value: "CASH", label: "Tunai" },
  { value: "DEBIT", label: "Kartu debit" },
  { value: "QRIS", label: "QRIS" },
];

export default async function AdminSettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  const params = await searchParams;
  const saved = typeof params.saved === "string" ? params.saved : "";
  const settings = await getSettings();

  return (
    <div>
      <p className="text-gold-deep text-xs font-semibold tracking-[0.22em] uppercase">
        Operasional
      </p>
      <h1 className="text-cocoa mt-2 text-3xl font-semibold">Pengaturan</h1>
      <p className="text-muted-foreground mt-2 max-w-2xl text-sm">
        Ubah kontak, jam buka, tautan
        {features.seasonal ? ", mode musiman" : ""}, dan data legal. Perubahan
        langsung dipakai halaman publik setelah disimpan.
      </p>

      {saved ? (
        <p className="bg-success/10 text-success mt-5 rounded-md px-4 py-3 text-sm font-medium">
          Pengaturan {savedLabels[saved] ?? saved} berhasil disimpan.
        </p>
      ) : null}

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <SettingsSection
          section="contact"
          title="Kontak"
          description="Nomor WhatsApp dipakai tombol WA di seluruh halaman publik."
        >
          <div className="grid gap-4">
            <div className="space-y-2">
              <Label htmlFor="whatsapp">Nomor WhatsApp</Label>
              <Input
                id="whatsapp"
                name="whatsapp"
                defaultValue={settings.contact.whatsapp}
                placeholder="6281234567890"
                required
              />
              <p className="text-muted-foreground text-xs">
                Format 62… tanpa spasi atau tanda plus.
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Telepon toko</Label>
              <Input
                id="phone"
                name="phone"
                defaultValue={settings.contact.phone}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                name="email"
                type="email"
                defaultValue={settings.contact.email}
              />
            </div>
          </div>
        </SettingsSection>

        <SettingsSection
          section="hours"
          title="Jam operasional"
          description="Centang tutup untuk hari yang tidak beroperasi. Konfirmasi jam sebelum publikasi."
        >
          <div className="space-y-3">
            {DAY_KEYS.map((day) => {
              const value = settings.hours[day];
              return (
                <div
                  key={day}
                  className="grid items-center gap-2 sm:grid-cols-[90px_1fr_1fr_70px]"
                >
                  <span className="text-cocoa text-sm font-medium">
                    {dayLabels[day]}
                  </span>
                  <Input
                    type="time"
                    name={`${day}Open`}
                    defaultValue={value.open}
                    aria-label={`Jam buka ${dayLabels[day]}`}
                  />
                  <Input
                    type="time"
                    name={`${day}Close`}
                    defaultValue={value.close}
                    aria-label={`Jam tutup ${dayLabels[day]}`}
                  />
                  <label className="text-muted-foreground flex items-center gap-2 text-xs">
                    <input
                      type="checkbox"
                      name={`${day}Closed`}
                      defaultChecked={value.closed}
                      className="border-border size-4 rounded"
                    />
                    Tutup
                  </label>
                </div>
              );
            })}
            <label className="text-muted-foreground flex items-start gap-2 text-sm">
              <input
                type="checkbox"
                name="hoursConfirmed"
                defaultChecked={settings.hoursConfirmed}
                className="border-border mt-0.5 size-4 rounded"
              />
              Saya sudah mengonfirmasi jam ini ke pemilik.
            </label>
          </div>
        </SettingsSection>

        <SettingsSection
          section="links"
          title="Tautan eksternal"
          description="Dipakai tombol GrabFood, Bela Pengadaan, Instagram, TikTok, dan peta."
        >
          <div className="grid gap-4">
            <div className="space-y-2">
              <Label htmlFor="grabFood">GrabFood</Label>
              <Input
                id="grabFood"
                name="grabFood"
                type="url"
                defaultValue={settings.links.grabFood}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="belaPengadaan">Bela Pengadaan</Label>
              <Input
                id="belaPengadaan"
                name="belaPengadaan"
                type="url"
                defaultValue={settings.links.belaPengadaan}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="instagram">Instagram</Label>
              <Input
                id="instagram"
                name="instagram"
                type="url"
                defaultValue={settings.links.instagram}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="tiktok">TikTok</Label>
              <Input
                id="tiktok"
                name="tiktok"
                type="url"
                defaultValue={settings.links.tiktok}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="maps">Google Maps</Label>
              <Input
                id="maps"
                name="maps"
                type="url"
                defaultValue={settings.links.maps}
              />
            </div>
          </div>
        </SettingsSection>

        {features.seasonal ? (
          <SettingsSection
            section="seasonal"
            title="Mode musiman"
            description="Aktifkan saat musim parcel atau hampers. Kategori musiman akan ditampilkan."
          >
            <div className="space-y-4">
              <label className="text-cocoa flex items-start gap-2 text-sm font-medium">
                <input
                  type="checkbox"
                  name="active"
                  defaultChecked={settings.seasonal.active}
                  className="border-border mt-0.5 size-4 rounded"
                />
                Aktifkan mode musiman
              </label>
              <div className="space-y-2">
                <Label htmlFor="label">Label musim</Label>
                <Input
                  id="label"
                  name="label"
                  defaultValue={settings.seasonal.label}
                  maxLength={60}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="note">Catatan musim</Label>
                <Input
                  id="note"
                  name="note"
                  defaultValue={settings.seasonal.note}
                  maxLength={200}
                />
              </div>
            </div>
          </SettingsSection>
        ) : null}

        <SettingsSection
          section="capacity"
          title="Kapasitas default"
          description="Dipakai simulator jika tanggal belum memiliki kuota khusus."
        >
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="defaultMaxBoxes">Maksimum dus per tanggal</Label>
              <Input
                id="defaultMaxBoxes"
                name="defaultMaxBoxes"
                type="number"
                inputMode="numeric"
                min={0}
                defaultValue={settings.capacity.defaultMaxBoxes ?? ""}
                placeholder="100"
              />
            </div>
            <label className="text-muted-foreground flex items-start gap-2 text-sm">
              <input
                type="checkbox"
                name="confirmed"
                defaultChecked={settings.capacity.confirmed}
                className="border-border mt-0.5 size-4 rounded"
              />
              Kapasitas ini sudah dikonfirmasi pemilik.
            </label>
          </div>
        </SettingsSection>

        <SettingsSection
          section="legal"
          title="Legalitas"
          description="Tampil di halaman instansi dan footer."
        >
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="entity">Nama badan usaha</Label>
              <Input
                id="entity"
                name="entity"
                defaultValue={settings.legal.entity}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="taxStatus">Status pajak</Label>
              <Input
                id="taxStatus"
                name="taxStatus"
                defaultValue={settings.legal.taxStatus}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="address">Alamat</Label>
              <Input
                id="address"
                name="address"
                defaultValue={settings.legal.address}
                required
              />
            </div>
          </div>
        </SettingsSection>

        <SettingsSection
          section="payments"
          title="Metode pembayaran"
          description="Hanya tampilkan metode yang benar-benar tersedia di toko."
        >
          <div className="space-y-3">
            {paymentOptions.map((option) => (
              <label
                key={option.value}
                className="text-cocoa flex items-center gap-2 text-sm"
              >
                <input
                  type="checkbox"
                  name="payments"
                  value={option.value}
                  defaultChecked={settings.payments.includes(option.value)}
                  className="border-border size-4 rounded"
                />
                {option.label}
              </label>
            ))}
          </div>
        </SettingsSection>
      </div>
    </div>
  );
}
