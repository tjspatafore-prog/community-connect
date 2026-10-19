import React from "react";
import { Outlet } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import HelpBot from "@/components/HelpBot";
import PageTracker from "@/components/team/PageTracker";
import { SiteContentProvider } from "@/hooks/useSiteContent";

export default function Layout({ footerProps = {} }) {
  return (
    <SiteContentProvider>
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <main className="flex-1">
          <Outlet />
        </main>
        <Footer {...footerProps} />
        <PageTracker />
        <HelpBot />
      </div>
    </SiteContentProvider>
  );
}