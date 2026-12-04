import { Award, BookOpen, Cable, Calculator, CircleHelp, Layers, LayoutDashboard, Network, Route, Shield, SquareStack, Terminal, Wrench } from "lucide-react";

export const navGroups = [
  { label: "Belajar", items: [
    { href: "/", label: "Dashboard", icon: LayoutDashboard },
    { href: "/materi", label: "Materi", icon: BookOpen },
    { href: "/osi", label: "OSI Explorer", icon: Layers },
  ] },
  { label: "Lab Praktik", items: [
    { href: "/playground", label: "Network Playground", icon: Network },
    { href: "/subnetting", label: "Subnetting Lab", icon: Calculator },
    { href: "/kabel", label: "Cable Simulator", icon: Cable },
    { href: "/cli", label: "CLI Simulator", icon: Terminal },
    { href: "/paket", label: "Packet Journey", icon: Route },
    { href: "/firewall", label: "Firewall Simulator", icon: Shield },
    { href: "/troubleshooting", label: "Troubleshooting Lab", icon: Wrench },
  ] },
  { label: "Evaluasi", items: [
    { href: "/kuis", label: "Quiz Center", icon: CircleHelp },
    { href: "/flashcards", label: "Flashcards", icon: SquareStack },
    { href: "/achievement", label: "Achievement", icon: Award },
  ] },
];
