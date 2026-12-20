import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import CockpitShell from "@/components/cockpit/CockpitShell";
import StatusStrip from "@/components/cockpit/StatusStrip";
import CommandRail from "@/components/cockpit/CommandRail";
import TelemetrySidebar from "@/components/telemetry/TelemetrySidebar";
import TacticalDock from "@/components/hud/TacticalDock";

const inter = Inter({ subsets: ["latin"], variable: '--font-inter' });
const jetbrains = JetBrains_Mono({ subsets: ["latin"], variable: '--font-technical' });

export const metadata: Metadata = {
  title: "JARVIS | Aerospace Cockpit",
  description: "Futuristic aerospace command deck AI assistant.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${jetbrains.variable} font-technical bg-obsidian`}>
        <CockpitShell
          status={<StatusStrip />}
          rail={<CommandRail />}
          sidebar={<TelemetrySidebar />}
          dock={<TacticalDock />}
        >
          {children}
        </CockpitShell>
      </body>
    </html>
  );
}

