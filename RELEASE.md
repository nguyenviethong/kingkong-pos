# Phat hanh KingKong POS

Ung dung kiem tra ban cap nhat tren GitHub Releases cua repository:

`https://github.com/nguyenviethong/kingkong-pos`

## Phat hanh mot phien ban moi

1. Dam bao source da duoc commit va push len GitHub.
2. Tang version (chon mot lenh phu hop):

```powershell
npm version patch
# npm version minor
# npm version major
```

3. Khai bao GitHub token trong cua so PowerShell hien tai:

```powershell
$env:GH_TOKEN = "YOUR_GITHUB_TOKEN"
```

Token can quyen tao GitHub Release cho repository `nguyenviethong/kingkong-pos`.
Khong ghi token vao source, `.env` hoac commit len GitHub.

4. Build va publish:

```powershell
npm run release
```

Electron Builder se upload cac file can thiet len GitHub Releases, gom:

- `KingKong-POS-Setup-x.y.z.exe`
- `KingKong-POS-Setup-x.y.z.exe.blockmap`
- `latest.yml`

## Hoat dong tren may nguoi dung

- Nguoi dung chi can cai file Setup lan dau.
- Moi khi mo ung dung, KingKong POS kiem tra GitHub Releases sau 5 giay.
- Ung dung tiep tuc kiem tra moi 4 gio khi dang chay.
- Neu co version moi, ung dung tu tai ban cap nhat.
- Khi tai xong, nguoi dung chon `Khoi dong lai` de cai dat.
- Neu chon `De sau`, ban cap nhat se duoc cai khi ung dung thoat.

## Luu y

- GitHub Release moi phai co version cao hon version dang cai.
- Repository phai public neu khong trien khai co che cap token rieng cho updater.
- Khong phat hanh lai cung mot version sau khi da thay doi file build.
- `npm run build` chi build local; `npm run release` moi upload len GitHub.
