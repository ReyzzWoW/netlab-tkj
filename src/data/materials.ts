export type Visual = "addressing" | "media" | "security" | "layers" | "ports" | "config";
export interface Section { title: string; text: string; points?: string[]; example?: { label: string; code: string } }
export interface Material {
  slug: Visual; title: string; summary: string; minutes: number;
  sections: Section[]; check: { q: string; options: string[]; answer: number; why: string };
  practice: { label: string; href: string };
}

export const materials: Material[] = [
  {
    slug: "addressing", title: "Pengalamatan Jaringan", summary: "IP address, subnetting, gateway, dan DNS.", minutes: 15,
    sections: [
      { title: "IP Address", text: "IP address adalah alamat logis tiap perangkat. IPv4 terdiri dari 32 bit yang ditulis sebagai empat oktet bernilai 0–255. IPv6 panjangnya 128 bit dan ditulis heksadesimal.", points: ["Privat: 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16", "Loopback: 127.0.0.0/8", "169.254.x.x muncul saat PC gagal mendapat IP dari DHCP"], example: { label: "IPv4 dan binernya", code: "192.168.1.10 = 11000000.10101000.00000001.00001010" } },
      { title: "Subnet Mask dan Subnetting", text: "Subnet mask memisahkan bagian network dan host. Subnetting meminjam bit host untuk membuat jaringan yang lebih kecil. Jumlah host usable = 2^(bit host) − 2.", points: ["/24 = 255.255.255.0, 254 host", "/26 = 255.255.255.192, 62 host, blok 64", "/30 = 255.255.255.252, 2 host, cocok untuk link antar router"], example: { label: "192.168.1.70/26", code: "Network   : 192.168.1.64\nHost      : 192.168.1.65 - 192.168.1.126\nBroadcast : 192.168.1.127" } },
      { title: "Gateway", text: "Gateway adalah IP router yang menjadi pintu keluar. Jika tujuan berada di jaringan lain, PC mengirim paket ke gateway. Alamat gateway harus satu subnet dengan PC.", example: { label: "Konfigurasi PC", code: "IP      : 192.168.1.10/24\nGateway : 192.168.1.1" } },
      { title: "DNS", text: "DNS menerjemahkan nama domain menjadi IP, seperti buku kontak. Tanpa DNS, kamu masih bisa ping ke IP tetapi tidak bisa membuka situs lewat namanya.", example: { label: "Cek DNS", code: "nslookup netlab.sch.id" } },
    ],
    check: { q: "PC 192.168.5.20/24 ingin mengakses jaringan lain. Gateway yang masuk akal?", options: ["192.168.6.1", "192.168.5.1", "192.168.5.255", "255.255.255.0"], answer: 1, why: "Gateway harus satu subnet dan bukan alamat broadcast." },
    practice: { label: "Latihan di Subnetting Lab", href: "/subnetting" },
  },
  {
    slug: "media", title: "Kabel dan Nirkabel", summary: "UTP, fiber optik, Wi-Fi, dan cara memilihnya.", minutes: 10,
    sections: [
      { title: "Kabel UTP", text: "Kabel pilin 4 pasang dengan konektor RJ45. Panjang maksimum satu segmen 100 meter.", points: ["Cat5e: hingga 1 Gbps", "Cat6: 1 Gbps, bisa 10 Gbps pada jarak pendek (sekitar 55 m)", "Straight untuk perangkat berbeda jenis (PC ke switch), crossover untuk sejenis (PC ke PC)", "Port modern punya Auto MDI-X sehingga keduanya sering sama-sama jalan"] },
      { title: "Fiber Optik", text: "Mengirim data sebagai cahaya sehingga tahan interferensi listrik dan menjangkau jarak jauh.", points: ["Single mode: inti kecil, jarak puluhan kilometer", "Multi mode: inti lebih besar, jarak ratusan meter, biaya perangkat lebih murah"] },
      { title: "Wireless (IEEE 802.11)", text: "Wi-Fi memakai gelombang radio. Frekuensi 2,4 GHz jangkauannya lebih jauh tetapi ramai, 5 GHz lebih cepat tetapi lebih mudah terhalang tembok.", points: ["Channel tidak tumpang tindih di 2,4 GHz: 1, 6, 11", "SSID adalah nama jaringan", "Gunakan WPA2 atau WPA3, hindari WEP"] },
    ],
    check: { q: "Dua gedung berjarak 800 meter harus dihubungkan dengan kabel. Pilihan terbaik?", options: ["UTP Cat5e", "UTP Cat6", "Fiber optik", "Kabel USB"], answer: 2, why: "UTP dibatasi 100 m per segmen, fiber jauh melampauinya." },
    practice: { label: "Rakit kabel di Cable Simulator", href: "/kabel" },
  },
  {
    slug: "security", title: "Keamanan Jaringan", summary: "Ancaman umum, firewall, dan kebiasaan aman.", minutes: 12,
    sections: [
      { title: "Prinsip CIA", text: "Keamanan menjaga tiga hal.", points: ["Confidentiality: data hanya dibaca yang berhak", "Integrity: data tidak diubah diam-diam", "Availability: layanan tersedia saat dibutuhkan"] },
      { title: "Ancaman Umum", text: "Kenali bentuknya supaya bisa mencegah.", points: ["Phishing: tipuan untuk mencuri akun", "Malware dan ransomware: program berbahaya", "DDoS: membanjiri layanan hingga lumpuh", "Man-in-the-middle: menyadap di tengah komunikasi"] },
      { title: "Firewall dan Hardening", text: "Firewall menyaring paket berdasarkan aturan yang dibaca dari atas ke bawah. Praktik baik: izinkan yang perlu saja, blokir sisanya.", points: ["Ganti password bawaan perangkat", "Matikan layanan yang tidak dipakai (misalnya Telnet)", "Gunakan SSH, HTTPS, dan VPN", "Update firmware secara berkala"], example: { label: "Contoh kebijakan", code: "1. allow tcp 443 dari any\n2. allow tcp 22 dari 192.168.1.0/24\n3. block semua" } },
    ],
    check: { q: "Protokol aman untuk mengelola router dari jauh?", options: ["Telnet", "FTP", "SSH", "HTTP"], answer: 2, why: "SSH mengenkripsi sesi, Telnet mengirim teks polos." },
    practice: { label: "Coba Firewall Simulator", href: "/firewall" },
  },
  {
    slug: "layers", title: "OSI Model dan TCP/IP", summary: "Tujuh layer, empat layer, dan enkapsulasi.", minutes: 12,
    sections: [
      { title: "OSI 7 Layer", text: "Model referensi yang membagi komunikasi menjadi tujuh tahap, dari bawah: Physical, Data Link, Network, Transport, Session, Presentation, Application." },
      { title: "Model TCP/IP", text: "Model praktis yang dipakai internet.", points: ["Application = OSI layer 5–7", "Transport = OSI layer 4", "Internet = OSI layer 3", "Network Access = OSI layer 1–2"] },
      { title: "Enkapsulasi", text: "Saat dikirim, tiap layer menambah informasinya. Di penerima prosesnya dibalik (dekapsulasi).", example: { label: "Urutan PDU", code: "Data → Segment → Packet → Frame → Bit" } },
    ],
    check: { q: "Router bekerja terutama pada layer?", options: ["Layer 1", "Layer 2", "Layer 3", "Layer 7"], answer: 2, why: "Router meneruskan paket berdasarkan IP, yaitu layer Network." },
    practice: { label: "Jelajahi OSI Explorer", href: "/osi" },
  },
  {
    slug: "ports", title: "Protokol dan Port", summary: "TCP, UDP, dan nomor port yang sering keluar ujian.", minutes: 10,
    sections: [
      { title: "TCP vs UDP", text: "TCP membuat koneksi (three-way handshake: SYN, SYN-ACK, ACK) dan menjamin data sampai. UDP langsung mengirim tanpa jaminan sehingga lebih ringan." },
      { title: "Port Penting", text: "Port menentukan aplikasi tujuan di sebuah perangkat.", example: { label: "Hafalkan", code: "20/21 FTP      22 SSH       23 Telnet\n25 SMTP        53 DNS       67/68 DHCP\n80 HTTP        110 POP3     143 IMAP\n443 HTTPS      3389 RDP     8291 Winbox" } },
      { title: "Protokol Pendukung", text: "Tidak semua protokol memakai port.", points: ["ICMP: dipakai ping dan traceroute", "ARP: mencari MAC address dari IP di jaringan lokal", "DHCP: membagikan IP otomatis"] },
    ],
    check: { q: "Port default HTTPS adalah?", options: ["80", "21", "443", "53"], answer: 2, why: "HTTPS memakai port 443." },
    practice: { label: "Lihat Packet Journey", href: "/paket" },
  },
  {
    slug: "config", title: "Dasar MikroTik dan Cisco", summary: "Mode perintah, IP address, route, dan NAT.", minutes: 15,
    sections: [
      { title: "Mode Cisco IOS", text: "Perintah Cisco tergantung mode yang aktif.", points: ["Router> user EXEC", "Router# privileged EXEC (enable)", "Router(config)# global configuration", "Router(config-if)# konfigurasi interface"], example: { label: "Memberi IP", code: "enable\nconfigure terminal\ninterface g0/0\nip address 192.168.1.1 255.255.255.0\nno shutdown\nend\nwrite memory" } },
      { title: "MikroTik RouterOS", text: "Perintah disusun seperti folder. Bisa dikonfigurasi lewat Winbox, WebFig, atau terminal.", example: { label: "Router sekolah sederhana", code: "/ip address add address=192.168.88.1/24 interface=ether2\n/ip route add dst-address=0.0.0.0/0 gateway=10.10.10.1\n/ip dns set servers=8.8.8.8\n/ip firewall nat add chain=srcnat out-interface=ether1 action=masquerade" } },
      { title: "Routing dan NAT", text: "Static route memberi tahu router jalan menuju jaringan yang tidak terhubung langsung. NAT masquerade mengganti IP privat dengan IP interface keluar agar bisa akses internet." },
    ],
    check: { q: "Perintah Cisco untuk mengaktifkan interface?", options: ["enable", "no shutdown", "start", "ip up"], answer: 1, why: "Interface router Cisco mati secara bawaan, diaktifkan dengan no shutdown." },
    practice: { label: "Praktik di CLI Simulator", href: "/cli" },
  },
];
