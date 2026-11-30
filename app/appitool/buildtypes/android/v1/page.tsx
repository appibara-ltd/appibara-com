import { promises as fs } from 'fs';
import path from 'path';
import type { Metadata } from 'next';
import { Card } from "@/components/Card";
import { MotionSection } from "@/components/MotionSection";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/header";
import { MarkdownViewer } from "@/components/MarkdownViewer";

// The SLSA build type https://appibara.com/appitool/buildtypes/android/v1. Attestations
// carry this URI permanently: never move or delete this page.
export const metadata: Metadata = {
    title: "appitool Android build type, v1",
    description: "SLSA provenance build type for Android apps built with appitool.",
};

async function getMarkdownContent() {
    const filePath = path.join(process.cwd(), 'markdown', 'appitool', 'buildtypes', 'android', 'v1.md');
    return fs.readFile(filePath, 'utf8');
}

export default async function AppitoolBuildTypeAndroidV1() {
    const markdownContent = await getMarkdownContent();
    return (
        <>
            <main className="flex flex-col row-start-2 items-center font-audiowide flex-auto justify-center pt-[100px]">
                <Header />
                <MotionSection className="w-full flex flex-col justify-center gap-[2rem] items-center font-audiowide flex-auto min-h-[calc(100vh-105px)] p-8">
                    <Card className="flex flex-col gap-[32px] max-w-[1200px] w-full">
                        <MarkdownViewer content={markdownContent} />
                    </Card>
                </MotionSection>
            </main>
            <Footer />
        </>
    );
}
