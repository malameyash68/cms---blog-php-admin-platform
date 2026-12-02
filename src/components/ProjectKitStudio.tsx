import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Code2,
  Copy,
  Download,
  FileText,
  FolderOpen,
  Network,
  Presentation,
  Printer,
  Terminal,
} from 'lucide-react';
import { PHP_PROJECT_FILES } from '../data/phpProjectFiles';
import {
  PRESENTATION_SLIDES,
  PROJECT_REPORT_CHAPTERS,
  SCREENSHOT_WALKTHROUGH,
  TESTING_MATRIX,
} from '../data/projectDeliverables';
import { ProjectKitTab } from '../types';
import { buildZipBlob } from '../utils/zipBuilder';
import { ProjectDiagrams } from './ProjectDiagrams';

interface ProjectKitStudioProps {
  initialTab?: ProjectKitTab;
}

export const ProjectKitStudio: React.FC<ProjectKitStudioProps> = ({
  initialTab = 'code',
}) => {
  const [activeTab, setActiveTab] = useState<ProjectKitTab>(initialTab);
  const [selectedFilePath, setSelectedFilePath] = useState<string>(
    PHP_PROJECT_FILES[0].path
  );
  const [copiedPath, setCopiedPath] = useState<string | null>(null);
  const [slideIndex, setSlideIndex] = useState(0);
  const [setupChecks, setSetupChecks] = useState<Record<number, boolean>>({});

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (activeTab !== 'slides') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        setSlideIndex((i) => Math.min(PRESENTATION_SLIDES.length - 1, i + 1));
      } else if (e.key === 'ArrowLeft') {
        setSlideIndex((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeTab]);

  const selectedFile = useMemo(
    () =>
      PHP_PROJECT_FILES.find((f) => f.path === selectedFilePath) ||
      PHP_PROJECT_FILES[0],
    [selectedFilePath]
  );

  const groupedFiles = useMemo(() => {
    const groups = new Map<string, typeof PHP_PROJECT_FILES>();
    for (const file of PHP_PROJECT_FILES) {
      const existing = groups.get(file.module) || [];
      existing.push(file);
      groups.set(file.module, existing);
    }
    return Array.from(groups.entries());
  }, []);

  const buildReportMarkdown = (): string => {
    const lines: string[] = [
      '# Final Year B.Sc. Computer Science Project Report',
      '## Project Title: Blog + CMS Platform With PHP Admin Panel (Inkwell CS)',
      '',
    ];
    for (const ch of PROJECT_REPORT_CHAPTERS) {
      lines.push(`## ${ch.number === '00' ? '' : `Chapter ${ch.number}: `}${ch.title}`);
      lines.push('');
      for (const sec of ch.sections) {
        lines.push(`### ${sec.heading}`);
        for (const p of sec.paragraphs) {
          lines.push(p);
          lines.push('');
        }
        if (sec.bullets) {
          for (const b of sec.bullets) {
            lines.push(`- ${b}`);
          }
          lines.push('');
        }
      }
    }
    return lines.join('\n');
  };

  const handleDownloadZip = () => {
    const entries = [
      ...PHP_PROJECT_FILES.map((f) => ({
        path: `blog_cms/${f.path}`,
        content: f.code,
      })),
      {
        path: 'blog_cms/docs/FINAL_YEAR_PROJECT_REPORT.md',
        content: buildReportMarkdown(),
      },
      {
        path: 'blog_cms/docs/PRESENTATION_10_SLIDES.md',
        content: PRESENTATION_SLIDES.map(
          (s) =>
            `# Slide ${s.slideNumber}: ${s.title}\n## ${s.subtitle}\n${s.bullets
              .map((b) => `- ${b}`)
              .join('\n')}\n\nTakeaway: ${s.takeaway}\n`
        ).join('\n---\n\n'),
      },
    ];
    const blob = buildZipBlob(entries);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'blog_cms_php_project.zip';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadReportMd = () => {
    const blob = new Blob([buildReportMarkdown()], {
      type: 'text/markdown;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Final_Year_Project_Report_Blog_CMS.md';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyCode = async () => {
    await navigator.clipboard.writeText(selectedFile.code);
    setCopiedPath(selectedFile.path);
    window.setTimeout(() => setCopiedPath(null), 2000);
  };

  const tabs: { id: ProjectKitTab; label: string; icon: React.ReactNode }[] = [
    { id: 'code', label: 'PHP & MySQL Code', icon: <Code2 className="w-4 h-4" /> },
    { id: 'diagrams', label: 'Diagrams (ER / UML)', icon: <Network className="w-4 h-4" /> },
    { id: 'slides', label: '10-Slide PPT', icon: <Presentation className="w-4 h-4" /> },
    { id: 'report', label: 'Project Report', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'setup', label: 'XAMPP & VS Code Guide', icon: <Terminal className="w-4 h-4" /> },
    { id: 'testing', label: 'Testing & Outputs', icon: <ClipboardCheck className="w-4 h-4" /> },
  ];

  const currentSlide = PRESENTATION_SLIDES[slideIndex];

  const setupSteps = [
    {
      title: '1. Download & Install XAMPP + VS Code',
      detail:
        'Install XAMPP (PHP 8.x, Apache, MariaDB/MySQL) and Visual Studio Code with the PHP Intelephense extension.',
    },
    {
      title: '2. Download & Extract blog_cms_php_project.zip',
      detail:
        'Click "Download PHP + SQL Bundle (.zip)" above and copy the extracted blog_cms folder into C:\\xampp\\htdocs\\blog_cms (Windows) or /Applications/XAMPP/htdocs/blog_cms (macOS).',
    },
    {
      title: '3. Start Apache and MySQL Services',
      detail:
        'Open XAMPP Control Panel and click Start next to Apache and Start next to MySQL until both modules show green status.',
    },
    {
      title: '4. Import database/blog_cms.sql via phpMyAdmin',
      detail:
        'Open Google Chrome at http://localhost/phpmyadmin, open the Import tab, select blog_cms/database/blog_cms.sql, and click Go to create all tables and sample data.',
    },
    {
      title: '5. Verify Database Configuration in VS Code',
      detail:
        'Open the blog_cms folder in VS Code and verify config/db.php uses DB_HOST = 127.0.0.1, DB_NAME = blog_cms, DB_USER = root, DB_PASS = "" (or your local MySQL password).',
    },
    {
      title: '6. Launch Public Website & Admin Panel in Chrome',
      detail:
        'Visit http://localhost/blog_cms/index.php for the public blog and http://localhost/blog_cms/admin/login.php for the Admin Dashboard.',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header Banner */}
      <div className="bg-white border border-[#E5DFD5] rounded-lg p-6 sm:p-8 mb-6 no-print">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#1E3A8A] mb-1.5">
              Final Year B.Sc. Computer Science Deliverables
            </p>
            <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1C1917]">
              Core PHP, MySQL &amp; Academic Documentation Studio
            </h1>
            <p className="text-sm text-[#57534E] mt-1.5 max-w-2xl">
              Complete Core PHP + Bootstrap 5 source files, normalized{' '}
              <code className="font-mono text-xs bg-[#F3EFE8] px-1.5 py-0.5 rounded">
                blog_cms.sql
              </code>{' '}
              database, vector UML/ER/DFD diagrams, 10-slide presentation, and
              printable project report.
            </p>
          </div>

          <button
            type="button"
            onClick={handleDownloadZip}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 text-xs font-semibold text-white bg-[#1C1917] hover:bg-[#1E3A8A] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Download PHP + SQL Bundle (.zip)
          </button>
        </div>

        {/* Sub-Navigation Tabs */}
        <div className="mt-6 pt-5 border-t border-[#EBE6DF] flex flex-wrap gap-1.5">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-[#1C1917] text-white'
                  : 'bg-[#FBF9F5] text-[#57534E] border border-[#E5DFD5] hover:border-[#1C1917] hover:text-[#1C1917]'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: PHP & MYSQL CODE EXPLORER */}
      {activeTab === 'code' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* File Explorer Tree */}
          <div className="lg:col-span-4 bg-white border border-[#E5DFD5] rounded-lg overflow-hidden">
            <div className="px-4 py-3 border-b border-[#EBE6DF] flex items-center justify-between bg-[#FBF9F5]">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#1C1917]">
                <FolderOpen className="w-4 h-4 text-[#1E3A8A]" />
                <span>blog_cms/ ({PHP_PROJECT_FILES.length} files)</span>
              </div>
            </div>
            <div className="p-3 max-h-[640px] overflow-y-auto space-y-4">
              {groupedFiles.map(([moduleName, files]) => (
                <div key={moduleName}>
                  <div className="px-2 text-[11px] font-semibold uppercase tracking-wider text-[#78716C] mb-1">
                    {moduleName}
                  </div>
                  <div className="space-y-0.5">
                    {files.map((file) => (
                      <button
                        key={file.path}
                        type="button"
                        onClick={() => setSelectedFilePath(file.path)}
                        className={`w-full text-left px-2.5 py-1.5 rounded text-xs font-mono transition-colors truncate cursor-pointer flex items-center gap-2 ${
                          selectedFile.path === file.path
                            ? 'bg-[#1E3A8A] text-white'
                            : 'text-[#44403C] hover:bg-[#F3EFE8]'
                        }`}
                      >
                        <FileText className="w-3.5 h-3.5 shrink-0 opacity-75" />
                        <span className="truncate">{file.path}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Code Viewer */}
          <div className="lg:col-span-8 bg-[#0F172A] text-slate-100 rounded-lg overflow-hidden border border-slate-800">
            <div className="px-5 py-3.5 bg-slate-900 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="font-mono text-xs font-semibold text-white">
                  blog_cms/{selectedFile.path}
                </div>
                <div className="text-xs text-slate-400 mt-0.5">
                  {selectedFile.description}
                </div>
              </div>
              <button
                type="button"
                onClick={handleCopyCode}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-100 rounded border border-slate-700 cursor-pointer"
              >
                {copiedPath === selectedFile.path ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy File</span>
                  </>
                )}
              </button>
            </div>

            <pre className="p-5 text-xs font-mono leading-relaxed overflow-x-auto max-h-[600px] overflow-y-auto text-slate-200">
              <code>{selectedFile.code}</code>
            </pre>
          </div>
        </div>
      )}

      {/* TAB 2: DIAGRAMS */}
      {activeTab === 'diagrams' && (
        <div className="bg-white border border-[#E5DFD5] rounded-lg p-6">
          <ProjectDiagrams />
        </div>
      )}

      {/* TAB 3: 10-SLIDE PPT PRESENTER */}
      {activeTab === 'slides' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 no-print">
            <div className="text-sm text-[#57534E] tabular-nums">
              Slide <strong className="text-[#1C1917]">{slideIndex + 1}</strong> of{' '}
              {PRESENTATION_SLIDES.length} (Use Left / Right arrow keys)
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSlideIndex((i) => Math.max(0, i - 1))}
                disabled={slideIndex === 0}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-white border border-[#D6CEBE] rounded-md disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                Previous
              </button>
              <button
                type="button"
                onClick={() =>
                  setSlideIndex((i) =>
                    Math.min(PRESENTATION_SLIDES.length - 1, i + 1)
                  )
                }
                disabled={slideIndex === PRESENTATION_SLIDES.length - 1}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-white border border-[#D6CEBE] rounded-md disabled:opacity-40 cursor-pointer"
              >
                Next
                <ChevronRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#1C1917] hover:bg-[#1E3A8A] rounded-md cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                Print Deck
              </button>
            </div>
          </div>

          {/* Active Slide Frame */}
          <div className="bg-white border border-[#D6CEBE] rounded-lg p-8 sm:p-12 min-h-[420px] flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-widest text-[#1E3A8A] mb-6 pb-3 border-b border-[#EBE6DF]">
                <span>Inkwell CS — B.Sc. CS Final Year Defense</span>
                <span className="font-mono tabular-nums">
                  Slide {String(currentSlide.slideNumber).padStart(2, '0')} / 10
                </span>
              </div>

              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917] mb-2">
                {currentSlide.title}
              </h2>
              <p className="text-base text-[#57534E] mb-8">{currentSlide.subtitle}</p>

              <ul className="space-y-4 text-base text-[#292524]">
                {currentSlide.bullets.map((bullet, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <span className="font-mono text-xs font-bold text-[#1E3A8A] mt-1.5 shrink-0">
                      0{idx + 1}.
                    </span>
                    <span className="leading-relaxed">{bullet}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-10 pt-5 border-t border-[#EBE6DF] flex items-center justify-between text-sm">
              <span className="font-medium text-[#1C1917]">
                Key Takeaway: <span className="text-[#57534E] font-normal">{currentSlide.takeaway}</span>
              </span>
            </div>
          </div>

          {/* Slide Thumbnails */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 no-print">
            {PRESENTATION_SLIDES.map((s, idx) => (
              <button
                key={s.slideNumber}
                type="button"
                onClick={() => setSlideIndex(idx)}
                className={`p-3 rounded-md border text-left transition-colors cursor-pointer ${
                  idx === slideIndex
                    ? 'bg-[#1C1917] text-white border-[#1C1917]'
                    : 'bg-white text-[#44403C] border-[#E5DFD5] hover:border-[#1C1917]'
                }`}
              >
                <div className="font-mono text-[11px] opacity-75 tabular-nums">
                  Slide {s.slideNumber}
                </div>
                <div className="text-xs font-semibold truncate mt-0.5">
                  {s.title}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: FINAL YEAR PROJECT REPORT */}
      {activeTab === 'report' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 no-print">
            <h2 className="font-serif text-2xl font-semibold text-[#1C1917]">
              Final Year B.Sc. CS Project Report (English)
            </h2>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleDownloadReportMd}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#1C1917] bg-white border border-[#D6CEBE] hover:border-[#1C1917] rounded-md cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Download Markdown (.md)
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#1C1917] hover:bg-[#1E3A8A] rounded-md cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                Print / Save as PDF
              </button>
            </div>
          </div>

          <div className="bg-white border border-[#E5DFD5] rounded-lg p-8 sm:p-12 space-y-10">
            <div className="text-center pb-8 border-b border-[#E5DFD5]">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#1E3A8A] mb-2">
                B.Sc. Computer Science — Final Year Project Report
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917] mb-3">
                Blog + CMS Platform With PHP Admin Panel
              </h2>
              <p className="text-sm text-[#57534E]">
                Technology Stack: HTML5, CSS3, JavaScript, Bootstrap 5, Core PHP &amp; MySQL (blog_cms)
              </p>
            </div>

            {PROJECT_REPORT_CHAPTERS.map((chapter) => (
              <section key={chapter.id} className="space-y-4">
                <h3 className="font-serif text-2xl font-semibold text-[#1C1917] pb-2 border-b border-[#EBE6DF]">
                  {chapter.number === '00'
                    ? chapter.title
                    : `Chapter ${chapter.number}: ${chapter.title}`}
                </h3>
                {chapter.sections.map((sec) => (
                  <div key={sec.heading} className="space-y-3">
                    <h4 className="text-base font-semibold text-[#1E3A8A]">
                      {sec.heading}
                    </h4>
                    {sec.paragraphs.map((p, i) => (
                      <p key={i} className="text-sm sm:text-base text-[#292524] leading-relaxed">
                        {p}
                      </p>
                    ))}
                    {sec.bullets && (
                      <ul className="list-disc pl-5 space-y-1.5 text-sm sm:text-base text-[#292524]">
                        {sec.bullets.map((b, i) => (
                          <li key={i}>{b}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </section>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: XAMPP & VS CODE GUIDE */}
      {activeTab === 'setup' && (
        <div className="bg-white border border-[#E5DFD5] rounded-lg p-6 sm:p-8 space-y-6">
          <div className="border-b border-[#EBE6DF] pb-4">
            <h2 className="font-serif text-2xl font-semibold text-[#1C1917]">
              Step-by-Step XAMPP &amp; Visual Studio Code Guide
            </h2>
            <p className="text-sm text-[#57534E] mt-1">
              Follow each step below to run the exported PHP + MySQL bundle locally in Google Chrome.
            </p>
          </div>

          <div className="space-y-4">
            {setupSteps.map((step, idx) => {
              const checked = Boolean(setupChecks[idx]);
              return (
                <div
                  key={step.title}
                  onClick={() =>
                    setSetupChecks((prev) => ({ ...prev, [idx]: !prev[idx] }))
                  }
                  className={`p-5 rounded-lg border transition-colors cursor-pointer flex items-start gap-4 ${
                    checked
                      ? 'bg-emerald-50/60 border-emerald-200'
                      : 'bg-[#FBF9F5] border-[#E5DFD5] hover:border-[#1C1917]'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded border flex items-center justify-center shrink-0 mt-0.5 ${
                      checked
                        ? 'bg-emerald-700 border-emerald-700 text-white'
                        : 'bg-white border-[#D6CEBE]'
                    }`}
                  >
                    {checked && <Check className="w-3.5 h-3.5" />}
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-[#1C1917]">
                      {step.title}
                    </h3>
                    <p className="text-sm text-[#57534E] mt-1 leading-relaxed">
                      {step.detail}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 6: TESTING MATRIX & OUTPUT EXPLANATION */}
      {activeTab === 'testing' && (
        <div className="space-y-8">
          <div className="bg-white border border-[#E5DFD5] rounded-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-[#EBE6DF] flex items-center justify-between">
              <div>
                <h2 className="font-serif text-xl font-semibold text-[#1C1917]">
                  Software Testing Documentation (12 Verified Test Cases)
                </h2>
                <p className="text-xs text-[#57534E] mt-0.5">
                  Covers functional CRUD, authentication, SQL injection, XSS escaping, and upload security.
                </p>
              </div>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#1C1917] border border-[#D6CEBE] rounded-md cursor-pointer no-print"
              >
                <Printer className="w-3.5 h-3.5" />
                Print Matrix
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-[#FBF9F5] border-b border-[#E5DFD5] text-xs text-[#57534E]">
                  <tr>
                    <th className="py-3 px-4 font-semibold">ID</th>
                    <th className="py-3 px-4 font-semibold">Module</th>
                    <th className="py-3 px-4 font-semibold">Test Scenario</th>
                    <th className="py-3 px-4 font-semibold">Test Input</th>
                    <th className="py-3 px-4 font-semibold">Expected Result</th>
                    <th className="py-3 px-4 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EBE6DF]">
                  {TESTING_MATRIX.map((tc) => (
                    <tr key={tc.id} className="hover:bg-[#FBF9F5]">
                      <td className="py-3 px-4 font-mono font-semibold text-[#1E3A8A] tabular-nums whitespace-nowrap">
                        {tc.id}
                      </td>
                      <td className="py-3 px-4 font-medium text-[#1C1917] whitespace-nowrap">
                        {tc.module}
                      </td>
                      <td className="py-3 px-4 font-medium text-[#1C1917]">
                        {tc.scenario}
                      </td>
                      <td className="py-3 px-4 text-[#57534E] font-mono text-xs">
                        {tc.input}
                      </td>
                      <td className="py-3 px-4 text-[#44403C]">{tc.expected}</td>
                      <td className="py-3 px-4 font-semibold text-emerald-700 whitespace-nowrap">
                        {tc.status}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-white border border-[#E5DFD5] rounded-lg p-6">
            <h2 className="font-serif text-xl font-semibold text-[#1C1917] mb-4">
              Project Output &amp; Screen Walkthrough Guide
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {SCREENSHOT_WALKTHROUGH.map((item) => (
                <div
                  key={item.screen}
                  className="p-4 rounded-md border border-[#EBE6DF] bg-[#FBF9F5]"
                >
                  <div className="text-sm font-semibold text-[#1C1917]">
                    {item.screen}
                  </div>
                  <div className="font-mono text-xs text-[#1E3A8A] mt-0.5 mb-2">
                    {item.route}
                  </div>
                  <p className="text-xs sm:text-sm text-[#57534E] leading-relaxed">
                    {item.explanation}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
