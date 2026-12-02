import React, { useRef, useState } from 'react';
import { Download } from 'lucide-react';

type DiagramKind = 'er' | 'usecase' | 'dfd' | 'activity';

export const ProjectDiagrams: React.FC = () => {
  const [activeDiagram, setActiveDiagram] = useState<DiagramKind>('er');
  const [dfdLevel, setDfdLevel] = useState<'0' | '1'>('1');
  const svgRef = useRef<SVGSVGElement | null>(null);

  const handleDownloadSvg = () => {
    if (!svgRef.current) return;
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svgRef.current);
    const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `blog_cms_${activeDiagram}${activeDiagram === 'dfd' ? `_level${dfdLevel}` : ''}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1 rounded-lg">
          {(
            [
              { id: 'er', label: 'ER Diagram' },
              { id: 'usecase', label: 'Use Case Diagram' },
              { id: 'dfd', label: 'Data Flow Diagram (DFD)' },
              { id: 'activity', label: 'Activity Diagram' },
            ] as { id: DiagramKind; label: string }[]
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveDiagram(item.id)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeDiagram === item.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          {activeDiagram === 'dfd' && (
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-md">
              <button
                type="button"
                onClick={() => setDfdLevel('0')}
                className={`px-2.5 py-1 text-xs font-medium rounded cursor-pointer ${
                  dfdLevel === '0' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                Level 0 (Context)
              </button>
              <button
                type="button"
                onClick={() => setDfdLevel('1')}
                className={`px-2.5 py-1 text-xs font-medium rounded cursor-pointer ${
                  dfdLevel === '1' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                Level 1 DFD
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={handleDownloadSvg}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-[#1D4ED8] rounded-md transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Download SVG
          </button>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg p-4 overflow-x-auto">
        {activeDiagram === 'er' && (
          <svg
            ref={svgRef}
            viewBox="0 0 1000 620"
            className="w-full min-w-[780px] h-auto font-sans"
            xmlns="http://www.w3.org/2000/svg"
          >
            <rect width="1000" height="620" fill="#FFFFFF" />
            <text x="24" y="34" fontSize="16" fontWeight="700" fill="#0F172A">
              Entity-Relationship Diagram — Database: blog_cms (MySQL InnoDB)
            </text>

            {/* Relationship Lines */}
            <path d="M 270 155 L 370 155" stroke="#475569" strokeWidth="2" />
            <text x="285" y="145" fontSize="11" fill="#1E3A8A" fontWeight="600">1 : N</text>

            <path d="M 270 365 L 370 250" stroke="#475569" strokeWidth="2" />
            <text x="285" y="325" fontSize="11" fill="#1E3A8A" fontWeight="600">1 : N</text>

            <path d="M 630 190 L 720 190" stroke="#475569" strokeWidth="2" />
            <text x="650" y="180" fontSize="11" fill="#1E3A8A" fontWeight="600">1 : N</text>

            <path d="M 270 430 L 720 270" stroke="#94A3B8" strokeWidth="1.5" strokeDasharray="5,4" />
            <text x="530" y="360" fontSize="11" fill="#64748B">0..N (optional user_id)</text>

            {/* Entity: categories */}
            <g transform="translate(40, 70)">
              <rect width="230" height="165" rx="6" fill="#F8FAFC" stroke="#0F172A" strokeWidth="1.5" />
              <rect width="230" height="32" rx="6" fill="#1E3A8A" />
              <text x="14" y="21" fontSize="13" fontWeight="700" fill="#FFFFFF">categories</text>
              <text x="14" y="54" fontSize="12" fill="#0F172A" fontWeight="600">PK  id : INT UNSIGNED</text>
              <text x="14" y="76" fontSize="12" fill="#334155">     name : VARCHAR(100)</text>
              <text x="14" y="98" fontSize="12" fill="#334155">UQ  slug : VARCHAR(120)</text>
              <text x="14" y="120" fontSize="12" fill="#334155">     description : VARCHAR(255)</text>
              <text x="14" y="142" fontSize="12" fill="#64748B">     created_at : TIMESTAMP</text>
            </g>

            {/* Entity: users */}
            <g transform="translate(40, 290)">
              <rect width="230" height="190" rx="6" fill="#F8FAFC" stroke="#0F172A" strokeWidth="1.5" />
              <rect width="230" height="32" rx="6" fill="#1E3A8A" />
              <text x="14" y="21" fontSize="13" fontWeight="700" fill="#FFFFFF">users</text>
              <text x="14" y="54" fontSize="12" fill="#0F172A" fontWeight="600">PK  id : INT UNSIGNED</text>
              <text x="14" y="76" fontSize="12" fill="#334155">     name : VARCHAR(100)</text>
              <text x="14" y="98" fontSize="12" fill="#334155">UQ  email : VARCHAR(150)</text>
              <text x="14" y="120" fontSize="12" fill="#334155">     password : VARCHAR(255)</text>
              <text x="14" y="142" fontSize="12" fill="#334155">     role : ENUM(editor,author,reader)</text>
              <text x="14" y="164" fontSize="12" fill="#334155">     status : ENUM(active,inactive)</text>
            </g>

            {/* Entity: posts */}
            <g transform="translate(370, 70)">
              <rect width="260" height="260" rx="6" fill="#F8FAFC" stroke="#0F172A" strokeWidth="2" />
              <rect width="260" height="32" rx="6" fill="#0F172A" />
              <text x="14" y="21" fontSize="13" fontWeight="700" fill="#FFFFFF">posts</text>
              <text x="14" y="54" fontSize="12" fill="#0F172A" fontWeight="600">PK  id : INT UNSIGNED</text>
              <text x="14" y="76" fontSize="12" fill="#9A3412" fontWeight="600">FK  category_id -&gt; categories.id</text>
              <text x="14" y="98" fontSize="12" fill="#9A3412" fontWeight="600">FK  author_id -&gt; users.id</text>
              <text x="14" y="120" fontSize="12" fill="#334155">     title : VARCHAR(200)</text>
              <text x="14" y="142" fontSize="12" fill="#334155">UQ  slug : VARCHAR(220)</text>
              <text x="14" y="164" fontSize="12" fill="#334155">     excerpt : TEXT</text>
              <text x="14" y="186" fontSize="12" fill="#334155">     content : LONGTEXT</text>
              <text x="14" y="208" fontSize="12" fill="#334155">     featured_image : VARCHAR(255)</text>
              <text x="14" y="230" fontSize="12" fill="#334155">     status : ENUM(published,draft)</text>
              <text x="14" y="250" fontSize="12" fill="#64748B">     views : INT UNSIGNED</text>
            </g>

            {/* Entity: comments */}
            <g transform="translate(720, 70)">
              <rect width="240" height="215" rx="6" fill="#F8FAFC" stroke="#0F172A" strokeWidth="1.5" />
              <rect width="240" height="32" rx="6" fill="#1E3A8A" />
              <text x="14" y="21" fontSize="13" fontWeight="700" fill="#FFFFFF">comments</text>
              <text x="14" y="54" fontSize="12" fill="#0F172A" fontWeight="600">PK  id : INT UNSIGNED</text>
              <text x="14" y="76" fontSize="12" fill="#9A3412" fontWeight="600">FK  post_id -&gt; posts.id (CASCADE)</text>
              <text x="14" y="98" fontSize="12" fill="#9A3412">FK  user_id -&gt; users.id (SET NULL)</text>
              <text x="14" y="120" fontSize="12" fill="#334155">     author_name : VARCHAR(100)</text>
              <text x="14" y="142" fontSize="12" fill="#334155">     author_email : VARCHAR(150)</text>
              <text x="14" y="164" fontSize="12" fill="#334155">     content : TEXT</text>
              <text x="14" y="186" fontSize="12" fill="#334155">     status : ENUM(approved,hidden)</text>
            </g>

            {/* Entity: admins */}
            <g transform="translate(370, 390)">
              <rect width="260" height="150" rx="6" fill="#F8FAFC" stroke="#0F172A" strokeWidth="1.5" />
              <rect width="260" height="32" rx="6" fill="#334155" />
              <text x="14" y="21" fontSize="13" fontWeight="700" fill="#FFFFFF">admins</text>
              <text x="14" y="54" fontSize="12" fill="#0F172A" fontWeight="600">PK  id : INT UNSIGNED</text>
              <text x="14" y="76" fontSize="12" fill="#334155">     name : VARCHAR(100)</text>
              <text x="14" y="98" fontSize="12" fill="#334155">UQ  email : VARCHAR(150)</text>
              <text x="14" y="120" fontSize="12" fill="#334155">     password : VARCHAR(255)</text>
              <text x="14" y="140" fontSize="12" fill="#64748B">     created_at : TIMESTAMP</text>
            </g>

            {/* Entity: contact_messages */}
            <g transform="translate(720, 340)">
              <rect width="240" height="200" rx="6" fill="#F8FAFC" stroke="#0F172A" strokeWidth="1.5" />
              <rect width="240" height="32" rx="6" fill="#334155" />
              <text x="14" y="21" fontSize="13" fontWeight="700" fill="#FFFFFF">contact_messages</text>
              <text x="14" y="54" fontSize="12" fill="#0F172A" fontWeight="600">PK  id : INT UNSIGNED</text>
              <text x="14" y="76" fontSize="12" fill="#334155">     name : VARCHAR(100)</text>
              <text x="14" y="98" fontSize="12" fill="#334155">     email : VARCHAR(150)</text>
              <text x="14" y="120" fontSize="12" fill="#334155">     subject : VARCHAR(180)</text>
              <text x="14" y="142" fontSize="12" fill="#334155">     message : TEXT</text>
              <text x="14" y="164" fontSize="12" fill="#334155">     is_read : TINYINT(1)</text>
              <text x="14" y="186" fontSize="12" fill="#64748B">     created_at : TIMESTAMP</text>
            </g>
          </svg>
        )}

        {activeDiagram === 'usecase' && (
          <svg
            ref={svgRef}
            viewBox="0 0 960 580"
            className="w-full min-w-[760px] h-auto font-sans"
            xmlns="http://www.w3.org/2000/svg"
          >
            <rect width="960" height="580" fill="#FFFFFF" />
            <text x="24" y="34" fontSize="16" fontWeight="700" fill="#0F172A">
              UML Use Case Diagram — Blog + CMS Platform
            </text>

            {/* System Boundary */}
            <rect x="220" y="55" width="520" height="500" rx="10" fill="#F8FAFC" stroke="#0F172A" strokeWidth="2" />
            <text x="380" y="82" fontSize="14" fontWeight="700" fill="#1E3A8A">
              Inkwell CS — Blog + CMS System
            </text>

            {/* Actor: Reader / Visitor (Left) */}
            <g transform="translate(80, 190)">
              <circle cx="25" cy="18" r="14" fill="none" stroke="#0F172A" strokeWidth="2" />
              <line x1="25" y1="32" x2="25" y2="74" stroke="#0F172A" strokeWidth="2" />
              <line x1="2" y1="48" x2="48" y2="48" stroke="#0F172A" strokeWidth="2" />
              <line x1="25" y1="74" x2="5" y2="104" stroke="#0F172A" strokeWidth="2" />
              <line x1="25" y1="74" x2="45" y2="104" stroke="#0F172A" strokeWidth="2" />
              <text x="-12" y="128" fontSize="13" fontWeight="700" fill="#0F172A">Public Reader</text>
            </g>

            {/* Actor: Administrator (Right) */}
            <g transform="translate(830, 230)">
              <circle cx="25" cy="18" r="14" fill="none" stroke="#0F172A" strokeWidth="2" />
              <line x1="25" y1="32" x2="25" y2="74" stroke="#0F172A" strokeWidth="2" />
              <line x1="2" y1="48" x2="48" y2="48" stroke="#0F172A" strokeWidth="2" />
              <line x1="25" y1="74" x2="5" y2="104" stroke="#0F172A" strokeWidth="2" />
              <line x1="25" y1="74" x2="45" y2="104" stroke="#0F172A" strokeWidth="2" />
              <text x="-20" y="128" fontSize="13" fontWeight="700" fill="#0F172A">Administrator</text>
            </g>

            {/* Reader Use Cases */}
            {[
              { y: 125, label: 'Browse Home & Latest Posts' },
              { y: 185, label: 'Filter Posts by Category' },
              { y: 245, label: 'Search Blog Articles' },
              { y: 305, label: 'Read Blog Details & Comment' },
              { y: 365, label: 'Submit Contact Inquiry' },
            ].map((uc) => (
              <g key={uc.label}>
                <line x1="130" y1="245" x2="270" y2={uc.y} stroke="#64748B" strokeWidth="1.5" />
                <ellipse cx="370" cy={uc.y} rx="108" ry="22" fill="#FFFFFF" stroke="#1E3A8A" strokeWidth="1.5" />
                <text x="370" y={uc.y + 4} textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#0F172A">
                  {uc.label}
                </text>
              </g>
            ))}

            {/* Admin Use Cases */}
            {[
              { y: 125, label: 'Secure Admin Login / Logout' },
              { y: 190, label: 'View Dashboard KPIs' },
              { y: 255, label: 'Add / Edit / Delete Blog Posts' },
              { y: 320, label: 'Upload & Verify Blog Images' },
              { y: 385, label: 'Manage Categories & Users' },
              { y: 450, label: 'Moderate Comments & Messages' },
              { y: 515, label: 'Edit Website Content & Password' },
            ].map((uc) => (
              <g key={uc.label}>
                <line x1="825" y1="280" x2="690" y2={uc.y} stroke="#64748B" strokeWidth="1.5" />
                <ellipse cx="585" cy={uc.y} rx="115" ry="22" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.5" />
                <text x="585" y={uc.y + 4} textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#0F172A">
                  {uc.label}
                </text>
              </g>
            ))}
          </svg>
        )}

        {activeDiagram === 'dfd' && dfdLevel === '0' && (
          <svg
            ref={svgRef}
            viewBox="0 0 920 420"
            className="w-full min-w-[700px] h-auto font-sans"
            xmlns="http://www.w3.org/2000/svg"
          >
            <rect width="920" height="420" fill="#FFFFFF" />
            <text x="24" y="34" fontSize="16" fontWeight="700" fill="#0F172A">
              Data Flow Diagram — Level 0 (Context Diagram)
            </text>

            {/* Visitor Entity */}
            <rect x="45" y="160" width="170" height="75" rx="4" fill="#F8FAFC" stroke="#0F172A" strokeWidth="2" />
            <text x="130" y="202" textAnchor="middle" fontSize="14" fontWeight="700" fill="#0F172A">Public Reader</text>

            {/* Central Process */}
            <circle cx="460" cy="198" r="95" fill="#1E3A8A" />
            <text x="460" y="190" textAnchor="middle" fontSize="14" fontWeight="700" fill="#FFFFFF">0.0</text>
            <text x="460" y="210" textAnchor="middle" fontSize="13" fontWeight="600" fill="#FFFFFF">Blog + CMS</text>
            <text x="460" y="228" textAnchor="middle" fontSize="13" fontWeight="600" fill="#FFFFFF">Platform</text>

            {/* Admin Entity */}
            <rect x="705" y="160" width="170" height="75" rx="4" fill="#F8FAFC" stroke="#0F172A" strokeWidth="2" />
            <text x="790" y="202" textAnchor="middle" fontSize="14" fontWeight="700" fill="#0F172A">Administrator</text>

            {/* Flows */}
            <line x1="215" y1="180" x2="365" y2="180" stroke="#0F172A" strokeWidth="1.5" />
            <polygon points="365,180 356,175 356,185" fill="#0F172A" />
            <text x="290" y="170" textAnchor="middle" fontSize="11" fill="#334155">Search, Comments, Inquiries</text>

            <line x1="365" y1="218" x2="215" y2="218" stroke="#1E3A8A" strokeWidth="1.5" />
            <polygon points="215,218 224,213 224,223" fill="#1E3A8A" />
            <text x="290" y="236" textAnchor="middle" fontSize="11" fill="#1E3A8A">Articles, Categories, Pages</text>

            <line x1="705" y1="180" x2="555" y2="180" stroke="#0F172A" strokeWidth="1.5" />
            <polygon points="555,180 564,175 564,185" fill="#0F172A" />
            <text x="630" y="170" textAnchor="middle" fontSize="11" fill="#334155">Auth, Posts, Media, Config</text>

            <line x1="555" y1="218" x2="705" y2="218" stroke="#1E3A8A" strokeWidth="1.5" />
            <polygon points="705,218 696,213 696,223" fill="#1E3A8A" />
            <text x="630" y="236" textAnchor="middle" fontSize="11" fill="#1E3A8A">KPI Stats, Reports, Inbox</text>
          </svg>
        )}

        {activeDiagram === 'dfd' && dfdLevel === '1' && (
          <svg
            ref={svgRef}
            viewBox="0 0 1000 580"
            className="w-full min-w-[780px] h-auto font-sans"
            xmlns="http://www.w3.org/2000/svg"
          >
            <rect width="1000" height="580" fill="#FFFFFF" />
            <text x="24" y="34" fontSize="16" fontWeight="700" fill="#0F172A">
              Data Flow Diagram — Level 1 DFD (Core Processes &amp; MySQL Data Stores)
            </text>

            {/* Entities */}
            <rect x="30" y="95" width="130" height="54" rx="4" fill="#F1F5F9" stroke="#0F172A" strokeWidth="1.5" />
            <text x="95" y="126" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0F172A">Public Reader</text>

            <rect x="30" y="360" width="130" height="54" rx="4" fill="#F1F5F9" stroke="#0F172A" strokeWidth="1.5" />
            <text x="95" y="391" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0F172A">Administrator</text>

            {/* Processes */}
            {[
              { x: 320, y: 120, id: '1.0', title: 'Article Display & Search' },
              { x: 320, y: 245, id: '2.0', title: 'Comment & Contact Handler' },
              { x: 320, y: 370, id: '3.0', title: 'Admin Authentication' },
              { x: 320, y: 495, id: '4.0', title: 'CMS Content & Media CRUD' },
            ].map((proc) => (
              <g key={proc.id}>
                <rect x={proc.x - 105} y={proc.y - 34} width="210" height="68" rx="34" fill="#1E3A8A" />
                <text x={proc.x} y={proc.y - 5} textAnchor="middle" fontSize="11" fontWeight="700" fill="#BFDBFE">
                  Process {proc.id}
                </text>
                <text x={proc.x} y={proc.y + 14} textAnchor="middle" fontSize="12" fontWeight="600" fill="#FFFFFF">
                  {proc.title}
                </text>
              </g>
            ))}

            {/* Data Stores */}
            {[
              { y: 95, id: 'D1', label: 'posts & categories' },
              { y: 195, id: 'D2', label: 'comments' },
              { y: 295, id: 'D3', label: 'contact_messages' },
              { y: 395, id: 'D4', label: 'admins & users' },
              { y: 495, id: 'D5', label: 'site_content & uploads/' },
            ].map((ds) => (
              <g key={ds.id} transform={`translate(690, ${ds.y - 24})`}>
                <line x1="0" y1="0" x2="250" y2="0" stroke="#0F172A" strokeWidth="1.5" />
                <line x1="0" y1="48" x2="250" y2="48" stroke="#0F172A" strokeWidth="1.5" />
                <line x1="46" y1="0" x2="46" y2="48" stroke="#0F172A" strokeWidth="1.5" />
                <text x="23" y="29" textAnchor="middle" fontSize="12" fontWeight="700" fill="#9A3412">{ds.id}</text>
                <text x="60" y="29" fontSize="12" fontWeight="600" fill="#0F172A">{ds.label}</text>
              </g>
            ))}

            {/* Arrows */}
            <line x1="160" y1="120" x2="215" y2="120" stroke="#0F172A" strokeWidth="1.5" />
            <line x1="95" y1="149" x2="215" y2="245" stroke="#0F172A" strokeWidth="1.5" />
            <line x1="160" y1="380" x2="215" y2="370" stroke="#0F172A" strokeWidth="1.5" />
            <line x1="95" y1="414" x2="215" y2="495" stroke="#0F172A" strokeWidth="1.5" />

            <line x1="425" y1="115" x2="690" y2="95" stroke="#475569" strokeWidth="1.5" />
            <line x1="425" y1="235" x2="690" y2="195" stroke="#475569" strokeWidth="1.5" />
            <line x1="425" y1="260" x2="690" y2="295" stroke="#475569" strokeWidth="1.5" />
            <line x1="425" y1="370" x2="690" y2="395" stroke="#475569" strokeWidth="1.5" />
            <line x1="425" y1="495" x2="690" y2="495" stroke="#475569" strokeWidth="1.5" />
            <line x1="425" y1="480" x2="690" y2="105" stroke="#94A3B8" strokeWidth="1.2" strokeDasharray="4,4" />
          </svg>
        )}

        {activeDiagram === 'activity' && (
          <svg
            ref={svgRef}
            viewBox="0 0 940 520"
            className="w-full min-w-[740px] h-auto font-sans"
            xmlns="http://www.w3.org/2000/svg"
          >
            <rect width="940" height="520" fill="#FFFFFF" />
            <text x="24" y="34" fontSize="16" fontWeight="700" fill="#0F172A">
              UML Activity Diagram — Admin Post Publishing &amp; Image Upload Flow
            </text>

            {/* Start Node */}
            <circle cx="470" cy="70" r="12" fill="#0F172A" />
            <line x1="470" y1="82" x2="470" y2="112" stroke="#0F172A" strokeWidth="1.5" />

            {/* Step 1 */}
            <rect x="330" y="112" width="280" height="42" rx="20" fill="#F8FAFC" stroke="#1E3A8A" strokeWidth="1.5" />
            <text x="470" y="138" textAnchor="middle" fontSize="12.5" fontWeight="600" fill="#0F172A">
              Admin Submits Login Credentials
            </text>
            <line x1="470" y1="154" x2="470" y2="184" stroke="#0F172A" strokeWidth="1.5" />

            {/* Decision 1 */}
            <polygon points="470,184 530,214 470,244 410,214" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.5" />
            <text x="470" y="218" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#92400E">Valid?</text>

            {/* Invalid branch */}
            <line x1="410" y1="214" x2="230" y2="214" stroke="#DC2626" strokeWidth="1.5" />
            <text x="320" y="206" textAnchor="middle" fontSize="11" fill="#DC2626" fontWeight="600">No</text>
            <rect x="50" y="193" width="180" height="42" rx="8" fill="#FEF2F2" stroke="#DC2626" strokeWidth="1.5" />
            <text x="140" y="218" textAnchor="middle" fontSize="12" fontWeight="600" fill="#991B1B">
              Show Auth Error
            </text>

            {/* Valid branch */}
            <line x1="470" y1="244" x2="470" y2="278" stroke="#16A34A" strokeWidth="1.5" />
            <text x="488" y="264" fontSize="11" fill="#16A34A" fontWeight="600">Yes</text>

            <rect x="315" y="278" width="310" height="42" rx="20" fill="#F8FAFC" stroke="#1E3A8A" strokeWidth="1.5" />
            <text x="470" y="304" textAnchor="middle" fontSize="12.5" fontWeight="600" fill="#0F172A">
              Open Add Post Form &amp; Select Cover Image
            </text>
            <line x1="470" y1="320" x2="470" y2="352" stroke="#0F172A" strokeWidth="1.5" />

            {/* Decision 2 */}
            <polygon points="470,352 545,384 470,416 395,384" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.5" />
            <text x="470" y="388" textAnchor="middle" fontSize="11" fontWeight="700" fill="#92400E">Valid MIME?</text>

            {/* Invalid MIME branch */}
            <line x1="545" y1="384" x2="700" y2="384" stroke="#DC2626" strokeWidth="1.5" />
            <text x="622" y="376" textAnchor="middle" fontSize="11" fill="#DC2626" fontWeight="600">No</text>
            <rect x="700" y="363" width="190" height="42" rx="8" fill="#FEF2F2" stroke="#DC2626" strokeWidth="1.5" />
            <text x="795" y="388" textAnchor="middle" fontSize="12" fontWeight="600" fill="#991B1B">
              Reject Unsafe Upload
            </text>

            {/* Valid MIME branch */}
            <line x1="470" y1="416" x2="470" y2="446" stroke="#16A34A" strokeWidth="1.5" />
            <text x="488" y="434" fontSize="11" fill="#16A34A" fontWeight="600">Yes</text>

            <rect x="310" y="446" width="320" height="42" rx="20" fill="#1E3A8A" />
            <text x="470" y="472" textAnchor="middle" fontSize="12.5" fontWeight="600" fill="#FFFFFF">
              PDO INSERT into MySQL &amp; Publish to Blog
            </text>

            {/* End Node */}
            <line x1="630" y1="467" x2="740" y2="467" stroke="#0F172A" strokeWidth="1.5" />
            <circle cx="758" cy="467" r="14" fill="none" stroke="#0F172A" strokeWidth="2" />
            <circle cx="758" cy="467" r="8" fill="#0F172A" />
          </svg>
        )}
      </div>
    </div>
  );
};
