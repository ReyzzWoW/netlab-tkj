export type Visual = "fundamentals" | "layers" | "media" | "addressing" | "ports" | "config" | "routing" | "services" | "vpn" | "dns_adv" | "fiber_adv" | "qos_monitoring" | "cloud_virt" | "security" | "cybersecurity" | "troubleshooting";
export interface Section { title: string; text: string; points?: string[]; example?: { label: string; code: string } }
export interface Material {
  slug: Visual; title: string; summary: string; minutes: number;
  sections: Section[]; check: { q: string; options: string[]; answer: number; why: string };
  practice: { label: string; href: string };
}

export const materials: Material[] = [
  {
    slug: "fundamentals",
    title: "Fundamental Jaringan Komputer",
    summary: "Konsep dasar jaringan, topologi fisik & logis, jenis jaringan (LAN, MAN, WAN), dan perangkat utama.",
    minutes: 12,
    sections: [
      {
        title: "Apa itu Jaringan Komputer?",
        text: "Jaringan komputer adalah kumpulan dua atau lebih perangkat yang saling terhubung untuk bertukar data dan berbagi sumber daya (printer, internet, file server) melalui media kabel maupun nirkabel.",
        points: [
          "PAN (Personal Area Network): jangkauan sangat dekat (Bluetooth, hotspot HP)",
          "LAN (Local Area Network): jaringan lokal dalam satu ruangan, lab, atau gedung sekolah",
          "MAN (Metropolitan Area Network): menghubungkan beberapa gedung dalam satu kota",
          "WAN (Wide Area Network): jaringan skala luas lintas kota, negara, hingga internet global"
        ]
      },
      {
        title: "Topologi Jaringan",
        text: "Topologi menggambarkan cara perangkat disusun dan dihubungkan secara fisik maupun logis.",
        points: [
          "Star: semua client terhubung ke satu pusat (Switch/Hub). Mudah dikelola, jika satu kabel putus tidak mengganggu yang lain",
          "Bus: memakai satu kabel utama (backbone). Murah namun rawan tabrakan data (collision)",
          "Ring: membentuk cincin tertutup, data mengalir satu arah atau dua arah",
          "Mesh: setiap perangkat saling terhubung langsung. Redundansi sangat tinggi untuk backbone router/server"
        ]
      },
      {
        title: "Perangkat Utama Jaringan",
        text: "Setiap perangkat memiliki peran spesifik dalam mengalirkan paket data.",
        points: [
          "Switch (Layer 2): meneruskan frame di dalam LAN berdasarkan MAC Address",
          "Router (Layer 3): menghubungkan dua atau lebih jaringan berbeda berdasarkan IP Address",
          "Access Point (AP): menjembatani perangkat nirkabel (Wi-Fi) ke jaringan kabel LAN",
          "Server & Client: Server menyediakan layanan (Web, DNS, DHCP), Client meminta layanan"
        ],
        example: {
          label: "Alur koneksi dasar lab sekolah",
          code: "PC Siswa -> Switch Lab -> Router Sekolah -> Modem ISP -> Internet"
        }
      }
    ],
    check: {
      q: "Topologi jaringan yang paling umum digunakan di ruang lab komputer modern karena mudah dikelola dan jika satu kabel putus tidak melumpuhkan seluruh lab adalah…",
      options: ["Topologi Bus", "Topologi Ring", "Topologi Star", "Topologi Coaxial"],
      answer: 2,
      why: "Topologi Star memusatkan koneksi ke Switch sehingga gangguan pada satu kabel client hanya berdampak pada perangkat tersebut."
    },
    practice: { label: "Rancang topologi di Playground", href: "/playground" }
  },
  {
    slug: "layers",
    title: "OSI Model dan TCP/IP",
    summary: "Tujuh layer OSI, empat layer TCP/IP, dan proses enkapsulasi data.",
    minutes: 12,
    sections: [
      {
        title: "OSI 7 Layer",
        text: "Model referensi yang membagi komunikasi jaringan menjadi tujuh tahap standar dari bawah ke atas: Physical, Data Link, Network, Transport, Session, Presentation, dan Application.",
        points: [
          "Layer 7 Application: antarmuka aplikasi pengguna (HTTP, DNS, SMTP, FTP)",
          "Layer 6 Presentation: format data, kompresi, dan enkripsi (SSL/TLS, JPEG)",
          "Layer 5 Session: membuka, menjaga, dan menutup sesi komunikasi",
          "Layer 4 Transport: pengiriman end-to-end, segmentasi, dan port (TCP/UDP)",
          "Layer 3 Network: pengalamatan logis IP dan pemilihan rute (Router)",
          "Layer 2 Data Link: pengalamatan fisik MAC dan framing (Switch)",
          "Layer 1 Physical: transmisi bit mentah berupa sinyal listrik, cahaya, atau gelombang radio (Kabel UTP, Fiber)"
        ]
      },
      {
        title: "Model TCP/IP",
        text: "Model praktis yang menjadi fondasi internet modern dengan 4 lapisan utama.",
        points: [
          "Application = gabungan OSI layer 5–7",
          "Transport = setara OSI layer 4",
          "Internet = setara OSI layer 3",
          "Network Access = gabungan OSI layer 1–2"
        ]
      },
      {
        title: "Enkapsulasi & Dekapsulasi",
        text: "Saat data dikirim dari pengirim, tiap layer menambahkan header (dan trailer di Data Link). Di sisi penerima prosesnya dibalik (dekapsulasi) hingga menjadi data utuh kembali.",
        example: {
          label: "Urutan PDU (Protocol Data Unit)",
          code: "Data (L5-7) → Segment (L4) → Packet (L3) → Frame (L2) → Bit (L1)"
        }
      }
    ],
    check: {
      q: "Router bekerja terutama pada layer berapa dalam model OSI?",
      options: ["Layer 1 (Physical)", "Layer 2 (Data Link)", "Layer 3 (Network)", "Layer 7 (Application)"],
      answer: 2,
      why: "Router meneruskan paket antarjaringan berdasarkan alamat IP, yang merupakan fungsi Layer 3 (Network)."
    },
    practice: { label: "Jelajahi OSI Explorer", href: "/osi" }
  },
  {
    slug: "media",
    title: "Media Transmisi: Kabel dan Nirkabel",
    summary: "Kabel UTP (T568A/B), fiber optik, gelombang Wi-Fi, dan standar instalasi.",
    minutes: 10,
    sections: [
      {
        title: "Kabel UTP (Unshielded Twisted Pair)",
        text: "Kabel tembaga pilin 4 pasang dengan konektor RJ45. Panjang maksimum satu segmen kabel UTP sesuai standar Ethernet adalah 100 meter.",
        points: [
          "Cat5e: mendukung kecepatan hingga 1 Gbps (1000BASE-T)",
          "Cat6: mendukung 1 Gbps hingga 100 m, dan 10 Gbps pada jarak pendek (maksimal ~55 m)",
          "Straight-through (T568B ke T568B): menghubungkan perangkat berbeda jenis (PC ke Switch, Switch ke Router)",
          "Crossover (T568A ke T568B): menghubungkan perangkat sejenis (PC ke PC, Switch ke Switch lama)",
          "Port modern sudah dilengkapi fitur Auto MDI-X sehingga jenis kabel otomatis disesuaikan"
        ],
        example: {
          label: "Urutan warna standar T568B (Pin 1 - 8)",
          code: "1. Putih-Oranye  2. Oranye
3. Putih-Hijau   4. Biru
5. Putih-Biru    6. Hijau
7. Putih-Coklat  8. Coklat"
        }
      },
      {
        title: "Fiber Optik",
        text: "Mengirimkan data menggunakan pulsa cahaya melalui inti kaca/plastik sehingga kebal terhadap interferensi elektromagnetik dan mampu menjangkau jarak sangat jauh.",
        points: [
          "Single-mode (SMF): inti sangat kecil (~9 µm), menggunakan laser, jarak tempuh puluhan kilometer (konektor umumnya biru/hijau)",
          "Multi-mode (MMF): inti lebih besar (~50/62,5 µm), menggunakan LED, jarak ratusan meter di dalam gedung/kampus (konektor umumnya krem/aqua)"
        ]
      },
      {
        title: "Wireless (IEEE 802.11)",
        text: "Wi-Fi memanfaatkan gelombang radio tanpa kabel fisik. Pemilihan pita frekuensi sangat memengaruhi performa jaringan.",
        points: [
          "2,4 GHz: jangkauan lebih luas dan menembus dinding lebih baik, namun kecepatan lebih rendah dan rawan interferensi",
          "5 GHz: kecepatan tinggi dan minim gangguan, namun jangkauan lebih pendek",
          "Channel non-overlapping di 2,4 GHz: Channel 1, 6, dan 11",
          "Keamanan Wi-Fi: selalu gunakan WPA2-AES atau WPA3, hindari WEP/Open"
        ]
      }
    ],
    check: {
      q: "Dua gedung sekolah berjarak 650 meter harus dihubungkan agar stabil dan tahan petir/interferensi. Pilihan media terbaik adalah…",
      options: ["UTP Cat5e", "UTP Cat6", "Kabel Fiber Optik", "Kabel Coaxial"],
      answer: 2,
      why: "Kabel UTP dibatasi maksimal 100 meter per segmen, sedangkan fiber optik mampu menjangkau ratusan meter hingga puluhan kilometer."
    },
    practice: { label: "Rakit kabel di Cable Simulator", href: "/kabel" }
  },
  {
    slug: "addressing",
    title: "IP Addressing & Subnetting",
    summary: "Struktur IPv4/IPv6, kelas IP, IP privat vs publik, perhitungan subnetting CIDR, dan VLSM.",
    minutes: 15,
    sections: [
      {
        title: "IPv4 dan IPv6",
        text: "IP address adalah identitas logis tiap perangkat di jaringan. IPv4 terdiri dari 32 bit (4 oktet desimal 0–255), sedangkan IPv6 terdiri dari 128 bit heksadesimal untuk mengatasi kelangkaan IPv4.",
        points: [
          "Rentang IP Privat (RFC 1918): 10.0.0.0/8, 172.16.0.0/12 (172.16–172.31), dan 192.168.0.0/16",
          "Loopback: 127.0.0.0/8 (127.0.0.1 untuk pengujian TCP/IP lokal)",
          "APIPA (169.254.0.0/16): muncul otomatis ketika PC diset DHCP namun gagal menghubungi server DHCP"
        ],
        example: {
          label: "Konversi IPv4 ke Biner",
          code: "192.168.1.10 = 11000000.10101000.00000001.00001010"
        }
      },
      {
        title: "Subnet Mask dan Perhitungan Subnetting",
        text: "Subnet mask memisahkan porsi Network ID dan Host ID. Rumus jumlah host valid (usable) adalah 2^(sisa bit host) − 2 (dikurangi 1 Network ID dan 1 Broadcast).",
        points: [
          "/24 = 255.255.255.0 → 256 IP total, 254 usable host",
          "/25 = 255.255.255.128 → 128 IP total, 126 usable host (blok 128)",
          "/26 = 255.255.255.192 → 64 IP total, 62 usable host (blok 64)",
          "/27 = 255.255.255.224 → 32 IP total, 30 usable host (blok 32)",
          "/30 = 255.255.255.252 → 4 IP total, 2 usable host (ideal untuk link point-to-point antar router)"
        ],
        example: {
          label: "Analisis 192.168.1.70/26",
          code: "Network ID : 192.168.1.64
First Host : 192.168.1.65
Last Host  : 192.168.1.126
Broadcast  : 192.168.1.127"
        }
      },
      {
        title: "Gateway dan VLSM",
        text: "Default Gateway adalah alamat IP router yang menjadi pintu keluar menuju subnet lain. VLSM (Variable Length Subnet Mask) memungkinkan pembagian blok subnet berbeda ukuran sesuai kebutuhan host tiap divisi agar tidak boros IP.",
        example: {
          label: "Contoh desain VLSM",
          code: "Lab Komputer (50 PC) -> /26 (62 host)
Ruang Guru   (20 PC) -> /27 (30 host)
Link Router-to-Router -> /30 (2 host)"
        }
      }
    ],
    check: {
      q: "PC memiliki IP 192.168.5.20/24 dan ingin mengakses internet. Alamat Default Gateway yang tepat adalah…",
      options: ["192.168.6.1", "192.168.5.1", "192.168.5.255", "255.255.255.0"],
      answer: 1,
      why: "Default gateway harus berada dalam satu subnet yang sama dengan PC dan bukan alamat network maupun broadcast."
    },
    practice: { label: "Latihan di Subnetting Lab", href: "/subnetting" }
  },
  {
    slug: "ports",
    title: "Protokol dan Port Jaringan",
    summary: "Perbedaan TCP vs UDP, three-way handshake, serta daftar port layanan penting.",
    minutes: 10,
    sections: [
      {
        title: "TCP vs UDP",
        text: "Layer Transport menyediakan dua protokol utama dengan karakteristik berbeda sesuai kebutuhan aplikasi.",
        points: [
          "TCP (Transmission Control Protocol): connection-oriented, memulai sesi dengan Three-Way Handshake (SYN → SYN-ACK → ACK), menjamin urutan dan keutuhan data (Web, SSH, Email)",
          "UDP (User Datagram Protocol): connectionless, mengirim datagram langsung tanpa handshake atau retransmisi sehingga latensi rendah (DNS, DHCP, Streaming, VoIP, Game Online)"
        ]
      },
      {
        title: "Nomor Port Standar (Well-Known Ports)",
        text: "Port (0–65535) mengidentifikasi aplikasi spesifik yang berjalan di dalam satu alamat IP.",
        example: {
          label: "Port Wajib Hafal Siswa TKJ",
          code: "20/21 : FTP (Transfer File)     22 : SSH (Remote Aman)
23    : Telnet (Remote Polos)   25 : SMTP (Kirim Email)
53    : DNS (Domain Name)     67/68 : DHCP
80    : HTTP (Web)             110 : POP3 | 143 : IMAP
443   : HTTPS (Web Aman)      3389 : RDP  | 8291 : Winbox"
        }
      },
      {
        title: "Protokol Inti Pendukung Jaringan",
        text: "Beberapa protokol bekerja di balik layar tanpa menggunakan nomor port TCP/UDP.",
        points: [
          "ICMP: mengirim pesan diagnostik dan error, digunakan oleh perintah ping dan traceroute",
          "ARP (Address Resolution Protocol): memetakan alamat IPv4 ke alamat fisik MAC di dalam jaringan lokal",
          "DHCP (DORA): Discover, Offer, Request, Acknowledge untuk pembagian IP otomatis"
        ]
      }
    ],
    check: {
      q: "Port default yang digunakan oleh layanan HTTPS dan Winbox MikroTik berturut-turut adalah…",
      options: ["80 dan 22", "443 dan 8291", "21 dan 3389", "53 dan 8080"],
      answer: 1,
      why: "HTTPS berjalan pada TCP port 443, sedangkan Winbox MikroTik secara default menggunakan TCP port 8291."
    },
    practice: { label: "Lihat alur di Packet Journey", href: "/paket" }
  },
  {
    slug: "config",
    title: "Konfigurasi Dasar Cisco IOS & MikroTik",
    summary: "Navigasi mode CLI Cisco IOS, perintah dasar MikroTik RouterOS, dan NAT Masquerade.",
    minutes: 15,
    sections: [
      {
        title: "Mode Konfigurasi Cisco IOS",
        text: "Cisco IOS memiliki hierarki mode perintah yang ditandai oleh perubahan simbol prompt.",
        points: [
          "Router> : User EXEC Mode (hanya perintah monitoring terbatas)",
          "Router# : Privileged EXEC Mode (masuk dengan 'enable', bisa melihat konfigurasi dan menyimpan)",
          "Router(config)# : Global Configuration Mode (masuk dengan 'configure terminal')",
          "Router(config-if)# : Interface Configuration Mode (misal 'interface g0/0')"
        ],
        example: {
          label: "Konfigurasi IP Interface Cisco",
          code: "enable
configure terminal
hostname R-Sekolah
interface g0/0
ip address 192.168.1.1 255.255.255.0
no shutdown
end
write memory"
        }
      },
      {
        title: "Struktur Perintah MikroTik RouterOS",
        text: "MikroTik menyusun menu perintah secara hierarkis menyerupai direktori dan dapat dikonfigurasi melalui Winbox, WebFig, maupun SSH/Terminal.",
        example: {
          label: "Setup Gateway Internet MikroTik",
          code: "/system identity set name=Router-TKJ
/ip address add address=192.168.88.1/24 interface=ether2
/ip dhcp-client add interface=ether1 disabled=no
/ip dns set servers=8.8.8.8,1.1.1.1 allow-remote-requests=yes
/ip firewall nat add chain=srcnat out-interface=ether1 action=masquerade"
        }
      },
      {
        title: "NAT Masquerade",
        text: "Karena IP privat (seperti 192.168.88.0/24) tidak dapat dirutekan langsung di internet publik, router melakukan Source NAT (masquerade) untuk menerjemahkan seluruh IP client lokal menjadi IP publik pada interface WAN."
      }
    ],
    check: {
      q: "Secara bawaan, port pada router Cisco berada dalam status administratively down. Perintah untuk mengaktifkannya adalah…",
      options: ["enable interface", "no shutdown", "interface up", "start port"],
      answer: 1,
      why: "Perintah 'no shutdown' di dalam mode interface mengaktifkan port router Cisco."
    },
    practice: { label: "Praktik di CLI Simulator", href: "/cli" }
  },
  {
    slug: "routing",
    title: "Routing & VLAN Switching",
    summary: "Tabel routing, Static Route, Default Route, Dynamic Routing, dan segmentasi VLAN.",
    minutes: 15,
    sections: [
      {
        title: "Cara Kerja Routing",
        text: "Routing adalah proses pemilihan jalur terbaik untuk mengirimkan paket dari satu jaringan ke jaringan lain. Router membaca IP tujuan paket lalu mencocokkannya dengan tabel routing (longest prefix match).",
        points: [
          "Connected Route (C): jaringan yang terhubung langsung ke interface router yang aktif",
          "Static Route (S): jalur yang ditambahkan manual oleh administrator jaringan",
          "Default Route (0.0.0.0/0): jalur cadangan (gateway of last resort) jika tujuan tidak terdaftar di tabel routing"
        ],
        example: {
          label: "Static Route di Cisco & MikroTik",
          code: "# Cisco IOS:
ip route 192.168.20.0 255.255.255.0 10.0.0.2

# MikroTik RouterOS:
/ip route add dst-address=192.168.20.0/24 gateway=10.0.0.2"
        }
      },
      {
        title: "Dynamic Routing (OSPF & RIP)",
        text: "Pada jaringan skala besar, router saling bertukar informasi rute secara otomatis menggunakan protokol routing dinamis.",
        points: [
          "RIP (Routing Information Protocol): menggunakan hop count sebagai metrik (maksimal 15 hop)",
          "OSPF (Open Shortest Path First): protokol link-state yang menghitung jalur tercepat berdasarkan bandwidth (cost) dan mendukung area"
        ]
      },
      {
        title: "VLAN (Virtual LAN)",
        text: "VLAN memecah satu switch fisik menjadi beberapa broadcast domain terpisah secara logis untuk meningkatkan keamanan dan efisiensi bandwidth.",
        points: [
          "Access Port: port switch yang terhubung ke perangkat akhir (PC/Printer) dan membawa satu VLAN",
          "Trunk Port (IEEE 802.1Q): jalur penghubung antar switch atau switch ke router yang membawa banyak VLAN sekaligus dengan penandaan tag VLAN ID"
        ]
      }
    ],
    check: {
      q: "Alamat tujuan yang digunakan untuk mendefinisikan Default Route pada IPv4 adalah…",
      options: ["255.255.255.255/32", "127.0.0.0/8", "0.0.0.0/0", "192.168.0.0/16"],
      answer: 2,
      why: "0.0.0.0/0 mencocokkan semua alamat IP tujuan yang tidak memiliki rute spesifik di tabel routing."
    },
    practice: { label: "Uji routing di Network Playground", href: "/playground" }
  },
  {
    slug: "services",
    title: "Network Services (DHCP, DNS, Web & Proxy)",
    summary: "Cara kerja layanan server inti: DHCP server, DNS record, Web server, dan manajemen bandwidth.",
    minutes: 12,
    sections: [
      {
        title: "DHCP Server (Dynamic Host Configuration Protocol)",
        text: "DHCP membagikan konfigurasi IP Address, Subnet Mask, Gateway, dan DNS kepada client secara otomatis sehingga menghindari kesalahan ketik dan konflik IP.",
        points: [
          "Proses DORA: 1. DHCP Discover (broadcast client) → 2. DHCP Offer (tawaran IP) → 3. DHCP Request (permintaan client) → 4. DHCP Acknowledge (konfirmasi)",
          "IP Pool: rentang alamat IP yang disediakan untuk dipinjamkan",
          "Lease Time: durasi masa sewa IP sebelum diperbarui",
          "Static Lease / Reservation: mengikat MAC Address tertentu agar selalu mendapat IP yang sama"
        ]
      },
      {
        title: "DNS Server & Jenis Record",
        text: "DNS mengubah nama domain yang mudah diingat manusia (misal smk-tkj.sch.id) menjadi alamat IP numerik.",
        points: [
          "A Record: memetakan nama domain ke alamat IPv4",
          "AAAA Record: memetakan nama domain ke alamat IPv6",
          "CNAME Record: membuat nama alias dari domain lain",
          "MX Record: menentukan server penerima email untuk domain tersebut"
        ]
      },
      {
        title: "Web Server, SSH, & Hotspot Captive Portal",
        text: "Dalam administrasi server Linux/MikroTik, administrator mengelola berbagai layanan jaringan.",
        points: [
          "Web Server (Nginx/Apache): melayani halaman HTTP/HTTPS",
          "SSH Server: administrasi server jarak jauh secara terenkripsi",
          "Hotspot Gateway (MikroTik): halaman login autentikasi pengguna sebelum mendapat akses internet"
        ],
        example: {
          label: "Setup DHCP Server MikroTik",
          code: "/ip pool add name=pool-lab ranges=192.168.88.10-192.168.88.100
/ip dhcp-server add name=dhcp-lab interface=ether2 address-pool=pool-lab disabled=no
/ip dhcp-server network add address=192.168.88.0/24 gateway=192.168.88.1 dns-server=8.8.8.8"
        }
      }
    ],
    check: {
      q: "Urutan tahapan komunikasi antara client dan DHCP server saat meminta IP otomatis adalah…",
      options: ["Offer → Discover → Request → ACK", "Discover → Offer → Request → ACK", "Request → Discover → ACK → Offer", "SYN → SYN-ACK → ACK"],
      answer: 1,
      why: "Tahapan DHCP dikenal dengan singkatan DORA: Discover, Offer, Request, Acknowledge."
    },
    practice: { label: "Simulasikan layanan di Playground", href: "/playground" }
  },
  {
    slug: "vpn",
    title: "VPN & Remote Access Aman",
    summary: "Konsep tunneling, enkripsi Site-to-Site vs Remote Access, protokol IPsec, OpenVPN, dan WireGuard.",
    minutes: 14,
    sections: [
      {
        title: "Konsep Dasar VPN & Tunneling",
        text: "VPN (Virtual Private Network) membangun jalur komunikasi terenkripsi (tunnel) di atas jaringan publik seperti internet sehingga perangkat jarak jauh seolah terhubung langsung ke jaringan lokal pribadi.",
        points: [
          "Tunneling: membungkus paket data asli di dalam paket protokol baru agar dapat melintasi jaringan publik dengan aman",
          "Enkripsi & Autentikasi: mencegah pihak ketiga menyadap isi paket (Confidentiality) maupun memalsukan pengirim (Integrity)",
          "Use Case Utama: menghubungkan kantor cabang ke kantor pusat serta mengamankan koneksi karyawan saat memakai Wi-Fi publik"
        ]
      },
      {
        title: "Arsitektur Site-to-Site vs Remote Access",
        text: "Pemilihan arsitektur VPN disesuaikan dengan skala dan kebutuhan topologi jaringan.",
        points: [
          "Site-to-Site VPN: menghubungkan dua gateway/router antar gedung atau kantor cabang secara permanen (misalnya MikroTik Cabang ke MikroTik Pusat)",
          "Remote Access VPN: menghubungkan perangkat pengguna tunggal (laptop/smartphone) ke server VPN kantor secara fleksibel dari mana saja"
        ]
      },
      {
        title: "Perbandingan Protokol VPN Populer",
        text: "Setiap protokol VPN memiliki karakteristik kecepatan, keamanan, dan port bawaan tersendiri.",
        points: [
          "WireGuard (UDP 51820): protokol modern yang sangat ringan, cepat, dan menggunakan kriptografi mutakhir dengan konfigurasi ringkas",
          "OpenVPN (TCP/UDP 1194): sangat fleksibel dan andal menembus firewall ketat menggunakan sertifikat SSL/TLS",
          "IPsec / L2TP (UDP 500, 4500, 1701): standar industri untuk Site-to-Site VPN antar router hardware maupun MikroTik"
        ],
        example: {
          label: "Contoh Konfigurasi Dasar WireGuard di MikroTik RouterOS v7",
          code: "/interface wireguard add name=wg-kantor listen-port=51820
/ip address add address=10.200.200.1/24 interface=wg-kantor
/interface wireguard peers add interface=wg-kantor public-key="<PUBLIC_KEY_CLIENT>" allowed-address=10.200.200.2/32"
        }
      }
    ],
    check: {
      q: "Jenis arsitektur VPN yang paling tepat digunakan untuk menghubungkan jaringan LAN kantor cabang di Bandung dengan jaringan LAN kantor pusat di Jakarta secara permanen adalah…",
      options: ["Remote Access VPN", "Site-to-Site VPN", "SSL Browser Proxy", "PPTP Client"],
      answer: 1,
      why: "Site-to-Site VPN menghubungkan keseluruhan jaringan lokal di dua lokasi fisik berbeda melalui gateway/router masing-masing."
    },
    practice: { label: "Uji kebijakan port VPN di Firewall Simulator", href: "/firewall" }
  },
  {
    slug: "dns_adv",
    title: "DNS Lanjutan & Keamanan Resolusi Nama",
    summary: "Alur resolusi rekursif vs otoritatif, DNS caching/forwarding, DNS Spoofing, DNSSEC, dan DNS Filtering.",
    minutes: 14,
    sections: [
      {
        title: "Resolusi Rekursif vs Authoritative DNS",
        text: "Proses penerjemahan nama domain melibatkan hierarki server DNS global dari tingkat akar hingga server pemilik zona domain.",
        points: [
          "Recursive Resolver (misal 8.8.8.8, 1.1.1.1, atau DNS ISP): server perantara yang menerima permintaan dari client lalu menelusuri hierarki DNS hingga mendapat jawaban IP",
          "Root Name Server (.): tingkat teratas yang mengarahkan ke server Top-Level Domain (.com, .id, .sch.id)",
          "Authoritative Name Server: server resmi yang menyimpan catatan asli (A, AAAA, MX, TXT) milik suatu domain"
        ],
        example: {
          label: "Alur Pencarian Domain smk-tkj.sch.id",
          code: "PC Client -> Recursive DNS -> Root Server (.) -> TLD (.id / .sch.id) -> Authoritative DNS -> IP Web Server"
        }
      },
      {
        title: "DNS Caching, Forwarding, & Sinkhole Filtering",
        text: "Administrator jaringan sering menjalankan server DNS lokal (seperti BIND9, Unbound, Pi-hole, atau MikroTik DNS) untuk efisiensi dan kontrol.",
        points: [
          "DNS Cache & TTL (Time To Live): menyimpan hasil resolusi sementara di RAM router/server agar akses ulang lebih cepat dan hemat bandwidth",
          "DNS Forwarding: meneruskan permintaan domain eksternal ke upstream DNS terpercaya (seperti Cloudflare 1.1.1.1 atau Quad9 9.9.9.9)",
          "DNS Sinkhole / Filtering: mengarahkan domain iklan, malware, atau situs terlarang ke alamat IP kosong (0.0.0.0) agar tidak dapat diakses pengguna lab"
        ]
      },
      {
        title: "Ancaman DNS Spoofing & Proteksi DNSSEC / DoH",
        text: "DNS standar berjalan tanpa enkripsi melalui UDP port 53 sehingga rentan dimanipulasi di tengah jalan.",
        points: [
          "DNS Spoofing / Cache Poisoning: penyerang menyuntikkan catatan IP palsu agar korban diarahkan ke situs tiruan (phishing)",
          "DNSSEC (DNS Security Extensions): menambahkan tanda tangan kriptografi pada DNS record untuk memverifikasi bahwa jawaban benar-benar berasal dari server otoritatif",
          "DoH (DNS over HTTPS) & DoT (DNS over TLS): mengenkripsi lalu lintas query DNS agar tidak disadap atau diubah oleh pihak perantara"
        ]
      }
    ],
    check: {
      q: "Teknologi keamanan DNS yang menambahkan tanda tangan digital kriptografis untuk memastikan jawaban IP tidak dipalsukan di tengah jalan adalah…",
      options: ["DHCP Snooping", "DNSSEC", "NAT Masquerade", "ARP Inspection"],
      answer: 1,
      why: "DNSSEC (DNS Security Extensions) memvalidasi keaslian dan integritas catatan DNS menggunakan tanda tangan kriptografi."
    },
    practice: { label: "Coba konfigurasi di CLI Simulator", href: "/cli" }
  },
  {
    slug: "fiber_adv",
    title: "Fiber Optik Lanjutan & Infrastruktur FTTH",
    summary: "Pengukuran redaman (OPM & Laser Source), pelacakan gangguan OTDR, fusion splicing, dan arsitektur FTTH/PON.",
    minutes: 15,
    sections: [
      {
        title: "Pengukuran Redaman: OPM & Optical Light Source",
        text: "Kualitas sambungan fiber optik ditentukan oleh seberapa kecil cahaya yang hilang (attenuation/loss) sepanjang kabel dan konektor, diukur dalam satuan dB dan dBm.",
        points: [
          "Optical Power Meter (OPM): alat ukur daya terima sinyal cahaya pada ujung kabel (umumnya pada panjang gelombang 1310 nm, 1490 nm, atau 1550 nm)",
          "Batas Redaman Ideal FTTH: daya terima di sisi pelanggan (ONT) umumnya berkisar antara −15 dBm hingga −25 dBm; jika lebih buruk dari −28 dBm koneksi sering putus (LOS)",
          "Penyebab Redaman Tinggi: tekukan kabel terlalu tajam (macrobending), ujung konektor kotor/berdebu, atau hasil penyambungan kurang presisi"
        ]
      },
      {
        title: "Pelacakan Gangguan dengan OTDR",
        text: "OTDR (Optical Time Domain Reflectometer) bekerja seperti radar cahaya dengan mengirimkan pulsa laser dan menganalisis pantulan balik (backscatter).",
        points: [
          "Menentukan Jarak Putus Kabel: menghitung waktu pantulan cahaya untuk mengetahui titik putus secara akurat hingga satuan meter",
          "Mendeteksi Titik Redaman: menampilkan grafik lokasi sambungan splice, konektor, atau splitter yang memiliki loss berlebih",
          "Visual Fault Locator (VFL): senter laser merah tampak (650 nm) untuk mengecek kebocoran cahaya atau putus kabel jarak pendek secara visual"
        ]
      },
      {
        title: "Fusion Splicing & Arsitektur FTTH (PON)",
        text: "Jaringan akses modern menggunakan arsitektur GPON/EPON (Passive Optical Network) yang membagi satu serat optik dari pusat ke banyak pelanggan menggunakan splitter pasif.",
        points: [
          "Fusion Splicer: mesin penyambung permanen dua inti serat kaca dengan busur listrik bersuhu tinggi (loss ideal < 0,05 dB) yang dilindungi protection sleeve",
          "OLT (Optical Line Terminal): perangkat aktif di kantor pusat/ISP yang memancarkan sinyal optik",
          "ODC & ODP: kotak distribusi pasif berisi Optical Splitter (misal rasio 1:8 atau 1:16) sebelum kabel dropcore masuk ke rumah/sekolah",
          "ONT / ONU (Optical Network Unit): modem optik di sisi pengguna yang mengubah sinyal cahaya kembali menjadi sinyal Ethernet/Wi-Fi"
        ],
        example: {
          label: "Alur Distribusi Jaringan FTTH",
          code: "OLT (Sentral ISP) -> Kabel Feeder -> ODC -> Kabel Distribusi -> ODP -> Dropcore -> ONT (Sekolah/Rumah)"
        }
      }
    ],
    check: {
      q: "Alat ukur fiber optik yang menampilkan grafik jarak lokasi kabel putus maupun titik sambungan bermasalah berdasarkan pantulan pulsa cahaya adalah…",
      options: ["LAN Tester", "OTDR (Optical Time Domain Reflectometer)", "Crimping Tool", "Tone Generator"],
      answer: 1,
      why: "OTDR menganalisis pantulan balik pulsa cahaya untuk memetakan jarak gangguan dan redaman di sepanjang jalur fiber optik."
    },
    practice: { label: "Ulangi dasar media di Cable Simulator", href: "/kabel" }
  },
  {
    slug: "qos_monitoring",
    title: "Manajemen Bandwidth (QoS) & Network Monitoring",
    summary: "Pengaturan Simple Queue & Queue Tree, prioritas trafik, SNMP, dan sistem pemantauan jaringan.",
    minutes: 13,
    sections: [
      {
        title: "Konsep QoS (Quality of Service) & Manajemen Bandwidth",
        text: "Tanpa pembatasan bandwidth, satu pengguna yang mengunduh file besar dapat menghabiskan seluruh kapasitas internet lab dan mengganggu pengguna lain.",
        points: [
          "CIR (Committed Information Rate / Limit-At): kecepatan minimum yang dijamin didapat oleh client saat jaringan sibuk",
          "MIR (Maximum Information Rate / Max-Limit): batas kecepatan maksimum yang bisa dicapai client saat bandwidth sedang longgar",
          "Simple Queue (MikroTik): cara cepat membatasi kecepatan upload/download berdasarkan target IP atau subnet",
          "Queue Tree & Mangle: pembagian bandwidth bertingkat berbasis jenis trafik (misal memprioritaskan Zoom/VoIP di atas unduhan video)"
        ],
        example: {
          label: "Contoh Simple Queue di MikroTik RouterOS",
          code: "/queue simple add name="Limit-Lab-TKJ" target=192.168.88.0/24 max-limit=20M/50M"
        }
      },
      {
        title: "Protokol Monitoring SNMP & Syslog",
        text: "Administrator memantau kesehatan ratusan perangkat secara terpusat tanpa harus login satu per satu.",
        points: [
          "SNMP (Simple Network Management Protocol - UDP 161/162): protokol standar untuk mengambil metrik perangkat seperti beban CPU, suhu, dan trafik interface",
          "SNMPv3: versi yang paling direkomendasikan karena mendukung autentikasi dan enkripsi dibanding SNMPv1/v2c yang hanya memakai community string teks polos",
          "Syslog (UDP 514): mengirimkan catatan log kejadian (login gagal, link down, reboot) dari router/switch ke server log terpusat"
        ]
      },
      {
        title: "Tools Pemantauan Jaringan Populer",
        text: "Data dari SNMP dan ICMP diolah oleh aplikasi monitoring menjadi grafik real-time dan notifikasi gangguan otomatis.",
        points: [
          "Zabbix / PRTG / LibreNMS: memantau status up/down perangkat, grafik penggunaan bandwidth port, dan mengirim alert ke Telegram/Email saat putus",
          "The Dude (MikroTik): aplikasi pemetaan topologi dan monitoring otomatis khusus ekosistem jaringan MikroTik",
          "Wireshark: penganalisis paket (packet sniffer) mendalam untuk mendiagnosis anomali protokol di tingkat frame dan bit"
        ]
      }
    ],
    check: {
      q: "Pada manajemen bandwidth MikroTik, parameter yang menentukan batas kecepatan maksimum yang boleh digunakan client ketika jaringan sedang longgar disebut…",
      options: ["Limit-At (CIR)", "Max-Limit (MIR)", "Burst Threshold", "Packet Mark"],
      answer: 1,
      why: "Max-Limit (Maximum Information Rate) menetapkan batas atas kecepatan tertinggi yang dapat diperoleh pengguna."
    },
    practice: { label: "Uji topologi di Network Playground", href: "/playground" }
  },
  {
    slug: "cloud_virt",
    title: "Virtualisasi Server & Pengenalan Cloud",
    summary: "Konsep Hypervisor (VM vs Container), Proxmox VE, Docker, dan administrasi VPS Linux.",
    minutes: 13,
    sections: [
      {
        title: "Virtual Machine (VM) vs Container",
        text: "Virtualisasi memungkinkan satu server fisik menjalankan banyak sistem layanan terisolasi secara efisien.",
        points: [
          "Hypervisor Tipe 1 (Bare-Metal): berjalan langsung di atas perangkat keras server tanpa OS perantara (contoh: Proxmox VE, VMware ESXi)",
          "Virtual Machine (VM): setiap VM memiliki sistem operasi (OS) dan kernel lengkap sendiri sehingga isolasinya sangat kuat namun lebih berat di RAM/storage",
          "Container (Docker): berbagi kernel OS host dan hanya mengemas aplikasi beserta dependensinya sehingga sangat ringan dan startup dalam hitungan detik"
        ]
      },
      {
        title: "VPS (Virtual Private Server) & Layanan Cloud",
        text: "Dalam praktik industri modern, banyak server organisasi dihosting di infrastruktur cloud alih-alih ruang server lokal.",
        points: [
          "IaaS (Infrastructure as a Service): menyewa server virtual mentah (VPS) yang dikelola penuh melalui SSH",
          "Keamanan Awal VPS Baru: update sistem, buat user non-root dengan sudo, aktifkan SSH Key authentication, dan pasang firewall UFW",
          "Snapshot & Backup Otomatis: fitur titik pemulihan instan sebelum melakukan pembaruan besar pada sistem produksi"
        ],
        example: {
          label: "Menjalankan Web Server Nginx via Docker",
          code: "docker run -d --name web-tkj -p 8080:80 nginx:alpine"
        }
      }
    ],
    check: {
      q: "Perbedaan utama antara Container (seperti Docker) dan Virtual Machine (VM) tradisional adalah…",
      options: [
        "Container membutuhkan kartu grafis khusus, sedangkan VM tidak",
        "Container berbagi kernel OS host sehingga jauh lebih ringan, sedangkan tiap VM menjalankan OS penuh sendiri",
        "VM hanya bisa berjalan di Windows, sedangkan Container hanya di macOS",
        "Container tidak mendukung koneksi jaringan TCP/IP"
      ],
      answer: 1,
      why: "Container tidak perlu mem-booting kernel OS terpisah untuk tiap instance, sehingga penggunaan RAM dan waktu start jauh lebih efisien."
    },
    practice: { label: "Latih manajemen server di Materi Cybersecurity", href: "/materi/cybersecurity" }
  },
  {
    slug: "security",
    title: "Keamanan Jaringan & Firewall",
    summary: "Prinsip CIA Triad, aturan firewall packet filtering, ACL, dan hardening perangkat.",
    minutes: 12,
    sections: [
      {
        title: "Prinsip Dasar CIA Triad",
        text: "Setiap kebijakan keamanan jaringan bertumpu pada tiga pilar utama.",
        points: [
          "Confidentiality (Kerahasiaan): memastikan data hanya dapat diakses oleh pihak yang berwenang (enkripsi, kontrol akses)",
          "Integrity (Integritas): menjamin keaslian data agar tidak diubah tanpa izin selama transit maupun penyimpanan (hashing)",
          "Availability (Ketersediaan): memastikan jaringan dan layanan selalu dapat diakses saat dibutuhkan (redundansi, mitigasi DDoS)"
        ]
      },
      {
        title: "Cara Kerja Firewall & Packet Filtering",
        text: "Firewall memeriksa setiap paket data yang melintas berdasarkan parameter Source IP, Destination IP, Protocol, dan Port, lalu mencocokkannya dengan daftar aturan (rules) secara berurutan dari atas ke bawah.",
        points: [
          "Accept / Allow: mengizinkan paket lewat",
          "Drop: membuang paket secara diam-diam tanpa mengirim balasan ke pengirim (lebih aman dari pemindaian port)",
          "Reject: menolak paket dan mengirimkan pesan error ICMP/TCP Reset ke pengirim",
          "Default Deny: praktik terbaik keamanan adalah mengizinkan layanan spesifik yang dibutuhkan saja, lalu memblokir sisanya"
        ],
        example: {
          label: "Contoh urutan aturan Firewall",
          code: "1. ACCEPT tcp dst-port=443 src=any (Izinkan HTTPS)
2. ACCEPT tcp dst-port=22 src=192.168.10.0/24 (SSH khusus admin)
3. DROP   all src=any (Blokir seluruh trafik lain)"
        }
      },
      {
        title: "Hardening Perangkat Jaringan",
        text: "Langkah penguatan keamanan dasar sebelum perangkat router atau switch terhubung ke internet.",
        points: [
          "Segera ubah username dan password bawaan (default) perangkat",
          "Nonaktifkan layanan tidak terenkripsi seperti Telnet, HTTP, dan FTP",
          "Batasi akses manajemen (SSH/Winbox) hanya dari IP jaringan administrator",
          "Perbarui firmware/RouterOS secara berkala untuk menutup celah keamanan"
        ]
      }
    ],
    check: {
      q: "Apa perbedaan utama antara aksi firewall DROP dan REJECT?",
      options: [
        "DROP hanya berlaku untuk UDP, REJECT untuk TCP",
        "DROP membuang paket tanpa memberi balasan, sedangkan REJECT mengirim pesan penolakan ke pengirim",
        "REJECT menghapus aturan firewall secara permanen",
        "Tidak ada perbedaan di antara keduanya"
      ],
      answer: 1,
      why: "DROP tidak memberikan respons sehingga pengirim harus menunggu timeout, sementara REJECT langsung mengembalikan pesan penolakan."
    },
    practice: { label: "Uji aturan di Firewall Simulator", href: "/firewall" }
  },
  {
    slug: "cybersecurity",
    title: "Cybersecurity & Pertahanan Sistem (Linux, SSH & Hydra)",
    summary: "Hardening server Linux, manajemen SSH aman, simulasi brute-force dengan Hydra, dan mitigasi pertahanan siber.",
    minutes: 18,
    sections: [
      {
        title: "Keamanan Sistem Operasi Linux & Hardening",
        text: "Linux adalah sistem operasi utama untuk server jaringan. Hardening (penguatan) dilakukan untuk menutup celah bawaan agar sistem tidak mudah disusupi penyerang.",
        points: [
          "Manajemen Pengguna & Hak Akses: Batasi akses root langsung, gunakan sudo untuk hak istimewa, dan amankan izin file dengan chmod/chown",
          "Manajemen Paket & Update: Selalu perbarui patch keamanan sistem secara berkala menggunakan apt update && apt upgrade",
          "UFW (Uncomplicated Firewall): Aktifkan firewall bawaan Linux untuk membatasi port yang terbuka ke publik",
          "Log Monitoring: Periksa file log (/var/log/auth.log) secara rutin untuk mendeteksi percobaan login mencurigakan"
        ],
        example: {
          label: "Contoh Hardening UFW Dasar di Ubuntu/Debian",
          code: "sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow 22/tcp
sudo ufw allow 443/tcp
sudo ufw enable"
        }
      },
      {
        title: "Keamanan SSH (Secure Shell) & Kunci Publik",
        text: "SSH (Port 22) adalah protokol remote server utama. Konfigurasi default SSH sering menjadi target utama penyerang di internet.",
        points: [
          "Menonaktifkan Login Root: Ubah konfigurasi di /etc/ssh/sshd_config menjadi PermitRootLogin no",
          "Otentikasi Kunci Publik (SSH Key): Ganti password dengan RSA/Ed25519 key pair agar jauh lebih aman dari serangan tebak sandi",
          "Mengubah Port Default: Mengganti port 22 ke port lain (misal 2222) untuk mengurangi serangan botnet otomatis",
          "Fail2ban: Alat keamanan otomatis untuk memblokir IP penyerang setelah beberapa kali gagal login"
        ],
        example: {
          label: "Konfigurasi /etc/ssh/sshd_config yang Aman",
          code: "Port 2222
PermitRootLogin no
PasswordAuthentication no
PubkeyAuthentication yes"
        }
      },
      {
        title: "Simulasi Brute-Force dengan Hydra",
        text: "Hydra adalah alat pengujian penetrasi (penetration testing) populer yang digunakan untuk menguji ketahanan layanan jaringan terhadap serangan tebak kata sandi (brute-force).",
        points: [
          "Fungsi Edukatif: Digunakan oleh pentester dan administrator untuk mengevaluasi apakah password server terlalu lemah atau mudah ditebak",
          "Cara Kerja: Menguji ribuan kombinasi kata sandi dari file kamus (wordlist) ke layanan target seperti SSH, FTP, atau HTTP-Form secara otomatis",
          "Mitigasi & Pertahanan: Karena rentan terhadap brute-force, administrator wajib menggunakan password yang kompleks, kunci SSH, serta memasang pembatas percobaan login seperti Fail2ban atau rate-limiting di firewall"
        ],
        example: {
          label: "Contoh Perintah Pengujian Hydra pada SSH",
          code: "hydra -l admin -P wordlist.txt ssh://192.168.1.100 -p 22"
        }
      },
      {
        title: "Mitigasi Serangan & Pertahanan Berlapis (Defense in Depth)",
        text: "Keamanan jaringan tidak cukup hanya dengan satu pengamanan, melainkan kombinasi pertahanan berlapis.",
        points: [
          "Prinsip Least Privilege: Berikan hak akses sekecil mungkin yang dibutuhkan pengguna untuk bekerja",
          "Network Segmentation: Memisahkan server publik, jaringan internal lab, dan perangkat manajemen",
          "Backup 3-2-1: 3 salinan data, 2 media berbeda, 1 salinan offline untuk perlindungan dari ransomware"
        ]
      }
    ],
    check: {
      q: "Mengapa administrator server Linux sangat disarankan untuk menonaktifkan login root langsung (PermitRootLogin no) pada layanan SSH?",
      options: [
        "Agar server berjalan lebih cepat",
        "Untuk mencegah penyerang langsung menebak password akun superuser (root) dari internet",
        "Karena protokol SSH tidak mendukung user root",
        "Agar koneksi internet menjadi unlimited"
      ],
      answer: 1,
      why: "Akun root adalah target utama botnet dan peretas; menonaktifkannya memaksa penyerang menebak nama user lain terlebih dahulu sebelum melakukan eskalasi hak akses."
    },
    practice: { label: "Uji aturan keamanan di Firewall Lab", href: "/firewall" }
  },
slug: "troubleshooting",
    title: "Network Troubleshooting Sistematis",
    summary: "Metodologi diagnosis gangguan jaringan bottom-up/top-down dan penggunaan utilitas diagnostik.",
    minutes: 12,
    sections: [
      {
        title: "Pendekatan Terstruktur (Model OSI)",
        text: "Saat jaringan bermasalah, teknisi TKJ tidak menebak-nebak secara acak, melainkan memeriksa secara berurutan dari layer terbawah (Bottom-Up).",
        points: [
          "1. Cek Layer 1 (Physical): pastikan kabel terpasang kencang, lampu indikator port menyala, dan interface tidak dalam status shutdown",
          "2. Cek Layer 2 (Data Link): periksa konfigurasi VLAN, status trunk, dan tabel MAC address switch",
          "3. Cek Layer 3 (Network): pastikan IP Address unik (tidak bentrok), subnet mask benar, default gateway satu subnet, dan tabel routing lengkap",
          "4. Cek Layer 4–7 (Transport & Application): periksa aturan firewall yang mungkin memblokir port dan pastikan alamat DNS server merespons"
        ]
      },
      {
        title: "Utilitas Diagnostik Jaringan",
        text: "Perintah wajib yang digunakan teknisi untuk mengisolasi titik kegagalan koneksi.",
        example: {
          label: "Urutan Pengujian Konektivitas",
          code: "1. ipconfig /all  (atau ip a)      -> Cek IP, Mask, Gateway, DNS
2. ping 127.0.0.1                 -> Cek stack TCP/IP lokal
3. ping 192.168.1.1               -> Cek koneksi ke Default Gateway
4. ping 8.8.8.8                   -> Cek koneksi internet (tanpa DNS)
5. nslookup netlab.sch.id         -> Cek resolusi nama DNS
6. tracert 8.8.8.8 (traceroute)   -> Lacak titik hop tempat paket terhenti"
        }
      },
      {
        title: "Gejala Umum dan Penyebabnya",
        text: "Mengenali pola gejala mempercepat proses perbaikan.",
        points: [
          "Ping ke IP berhasil, tetapi membuka domain gagal → Masalah pada konfigurasi DNS Server",
          "Ping sesama PC satu LAN berhasil, tetapi gagal ke luar subnet → Default Gateway salah atau belum ada rute di router",
          "IP PC bernilai 169.254.x.x → PC gagal menghubungi DHCP Server",
          "Request Timed Out (RTO) lintas router → Rute balik (return route) belum dikonfigurasi atau terblokir firewall"
        ]
      }
    ],
    check: {
      q: "Sebuah PC dapat melakukan ping ke 8.8.8.8 dengan sukses, namun gagal membuka situs web melalui nama domainnya. Komponen yang paling mungkin bermasalah adalah…",
      options: ["Kabel UTP terputus", "Default Gateway salah", "Konfigurasi DNS Server", "Subnet mask terlalu kecil"],
      answer: 2,
      why: "Koneksi IP sudah berjalan normal hingga internet (8.8.8.8), sehingga kegagalan akses berbasis nama domain disebabkan oleh DNS."
    },
    practice: { label: "Pecahkan kasus di Troubleshooting Lab", href: "/troubleshooting" }
  }
];
