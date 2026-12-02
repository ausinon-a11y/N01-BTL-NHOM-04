import React, { useState } from 'react';
import { User } from 'firebase/auth';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { 
  Sparkles, 
  Send, 
  Bot, 
  Copy, 
  Check, 
  Lock, 
  LogIn, 
  RefreshCw, 
  AlertCircle, 
  CheckCircle2, 
  FileText, 
  Megaphone, 
  Share2, 
  HeartHandshake,
  Lightbulb,
  ExternalLink
} from 'lucide-react';
import { googleSignIn, signOut } from '../services/auth';
import { sendMarketingPrompt, isUserAdmin } from '../services/marketingApi';

interface MarketingViewProps {
  currentUser: User | null;
  onUserChange: (user: User | null) => void;
  onToast: (msg: string) => void;
}

export const MarketingView: React.FC<MarketingViewProps> = ({
  currentUser,
  onUserChange,
  onToast,
}) => {
  const [prompt, setPrompt] = useState('');
  const [output, setOutput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [history, setHistory] = useState<Array<{ role: 'user' | 'agent'; text: string; time: string }>>([]);

  const isAdmin = isUserAdmin(currentUser);

  const samplePrompts = [
    {
      title: 'Bài viết tìm chủ gấp cho chó/mèo bị thương',
      prompt: 'Viết bài đăng Facebook giàu cảm xúc kêu gọi nhận nuôi bé chó khuyết tật đang hồi phục tại trạm, nhấn mạnh tính cách ngoan và kiên cường.',
      icon: Megaphone,
    },
    {
      title: 'Kêu gọi quyên góp thức ăn & viện phí',
      prompt: 'Soạn thảo thông điệp minh bạch kêu gọi quỹ hỗ trợ chi phí phẫu thuật cho 3 ca cứu hộ khẩn cấp trong tuần này của CPAPS.',
      icon: HeartHandshake,
    },
    {
      title: 'Kế hoạch truyền thông ngày hội nhận nuôi',
      prompt: 'Lập dàn ý kế hoạch truyền thông 7 ngày trước sự kiện "Ngày Hội Tìm Mái Ấm" cuối tuần tại Hà Nội với các thông điệp thu hút giới trẻ.',
      icon: Lightbulb,
    },
    {
      title: 'Kịch bản Video ngắn TikTok/Reels cảm động',
      prompt: 'Viết kịch bản video ngắn 45 giây trước và sau cứu hộ một bé mèo lang thang, kèm lời bình chạm đến trái tim người xem.',
      icon: Share2,
    },
  ];

  const handleLogin = async () => {
    try {
      const res = await googleSignIn();
      if (res) {
        onUserChange(res.user);
        onToast(`Đã đăng nhập: ${res.user.email}`);
      }
    } catch (err: any) {
      onToast(`Lỗi đăng nhập: ${err.message || 'Không thể xác thực'}`);
    }
  };

  const handleSubmit = async (e?: React.FormEvent, customText?: string) => {
    if (e) e.preventDefault();
    const textToSend = customText || prompt;
    if (!textToSend.trim() || isLoading) return;

    setIsLoading(true);
    setErrorMessage(null);

    const currentTime = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
    setHistory((prev) => [...prev, { role: 'user', text: textToSend, time: currentTime }]);
    setPrompt('');

    try {
      const responseOutput = await sendMarketingPrompt(textToSend, currentUser);
      setOutput(responseOutput);
      setHistory((prev) => [
        ...prev,
        { role: 'agent', text: responseOutput, time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) },
      ]);
      onToast('AI Marketing Agent đã tạo phản hồi thành công!');
    } catch (err: any) {
      const msg = err.message || 'Lỗi kết nối tới AI Marketing Agent';
      setErrorMessage(msg);
      onToast(`Lỗi: ${msg}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = () => {
    if (!output) return;
    navigator.clipboard.writeText(output);
    setCopied(true);
    onToast('Đã sao chép nội dung marketing vào clipboard!');
    setTimeout(() => setCopied(false), 2500);
  };

  // 1. Case: Not Logged In
  if (!currentUser) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 animate-fade-in">
        <div className="bg-white rounded-3xl p-8 md:p-12 border border-[#E3E2DF] shadow-sm text-center max-w-xl mx-auto space-y-6">
          <div className="w-16 h-16 bg-[#974729]/10 text-[#974729] rounded-2xl flex items-center justify-center mx-auto">
            <Lock className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-extrabold text-[#24150F]">
              Khu Vực AI Marketing Agent
            </h2>
            <p className="text-sm text-[#4F4541] leading-relaxed">
              Trang này dành riêng cho quản trị viên và đội ngũ truyền thông của Trạm để sáng tạo nội dung, chiến dịch và bài đăng cứu hộ thông qua n8n Agent.
            </p>
          </div>

          <div className="pt-2">
            <button
              onClick={handleLogin}
              className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-[#974729] hover:bg-[#803a1f] text-white font-bold text-sm shadow-md transition-all cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              Đăng nhập tài khoản Google Quản trị
            </button>
          </div>

          <p className="text-xs text-[#817470]">
            Chỉ email quản trị viên được cấp quyền mới có thể truy cập backend AI Agent.
          </p>
        </div>
      </div>
    );
  }

  // 2. Case: Logged In but Not Admin
  if (!isAdmin) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 animate-fade-in">
        <div className="bg-white rounded-3xl p-8 md:p-12 border border-amber-200 shadow-sm text-center max-w-xl mx-auto space-y-6">
          <div className="w-16 h-16 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center mx-auto border border-amber-200">
            <AlertCircle className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-extrabold text-[#24150F]">
              Yêu Cầu Quyền Quản Trị Viên
            </h2>
            <p className="text-sm text-[#4F4541] leading-relaxed">
              Bạn đang đăng nhập bằng email: <strong className="text-[#24150F]">{currentUser.email}</strong>. Email này hiện chưa nằm trong danh sách quản trị viên được phép sử dụng AI Marketing Agent.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button
              onClick={() => signOut().then(() => onUserChange(null))}
              className="px-5 py-2.5 rounded-full border border-gray-300 text-xs font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Đăng xuất và đổi tài khoản
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 3. Admin View: AI Marketing Workspace
  return (
    <div className="max-w-[1280px] mx-auto px-4 md:px-8 py-8 md:py-12 animate-fade-in space-y-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#24150F] via-[#3a2218] to-[#974729] rounded-3xl p-6 md:p-10 text-white relative overflow-hidden shadow-xl">
        <div className="relative z-10 max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-xs font-semibold tracking-wide text-amber-200">
            <Sparkles className="w-3.5 h-3.5" /> n8n Marketing Agent & Gemini Multi-Skill
          </div>
          <h1 className="text-2xl md:text-4xl font-extrabold tracking-tight">
            AI Marketing Agent Quản Trị
          </h1>
          <p className="text-white/80 text-sm md:text-base leading-relaxed">
            Hệ thống tự động hóa chiến dịch, viết bài truyền thông, kịch bản gây quỹ và kêu gọi nhận nuôi thông qua 7 kỹ năng Marketing n8n kết hợp với Google Gemini.
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-4 text-xs text-white/70">
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Đã xác thực quản trị: <strong>{currentUser.email}</strong></span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Webhook: <strong>Backend Proxy Bảo Mật</strong></span>
            </div>
          </div>
        </div>

        {/* Decorative elements */}
        <div className="absolute right-[-40px] bottom-[-40px] w-72 h-72 bg-white/5 rounded-full blur-2xl pointer-events-none" />
      </div>

      {/* Suggested Quick Prompts */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#974729]">
          <FileText className="w-4 h-4" /> Mẫu Yêu Cầu Nhanh (7 Marketing Skills)
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {samplePrompts.map((item, idx) => {
            const Icon = item.icon;
            return (
              <button
                key={idx}
                onClick={() => {
                  setPrompt(item.prompt);
                }}
                className="text-left bg-white p-4 rounded-2xl border border-[#E3E2DF] hover:border-[#974729] hover:shadow-md transition-all group cursor-pointer flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="w-8 h-8 rounded-xl bg-[#974729]/10 text-[#974729] flex items-center justify-center group-hover:scale-105 transition-transform">
                    <Icon className="w-4 h-4" />
                  </div>
                  <h4 className="text-xs font-bold text-[#24150F] group-hover:text-[#974729] transition-colors">
                    {item.title}
                  </h4>
                  <p className="text-[11px] text-[#817470] line-clamp-2 leading-relaxed">
                    {item.prompt}
                  </p>
                </div>
                <span className="text-[10px] font-bold text-[#974729] mt-3 block">
                  Sử dụng mẫu này →
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Workspace Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Input Form & Recent Interaction */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-3xl p-6 md:p-8 border border-[#E3E2DF] shadow-sm space-y-5">
            <h3 className="font-extrabold text-lg text-[#24150F] flex items-center gap-2">
              <Bot className="w-5 h-5 text-[#974729]" />
              Nhập Yêu Cầu Cho Marketing Agent
            </h3>

            <form onSubmit={(e) => handleSubmit(e)} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#4F4541] mb-2">
                  Nội dung yêu cầu / Chiến dịch marketing (tiếng Việt):
                </label>
                <textarea
                  rows={6}
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Ví dụ: Viết một bài đăng Facebook kêu gọi nhận nuôi bé chó Bi (chân sau bị yếu nhưng rất thích chạy nhảy). Bài viết cần ấm áp, kèm các gạch đầu dòng hướng dẫn gia đình chuẩn bị..."
                  className="w-full p-4 rounded-2xl border border-[#817470]/30 focus:border-[#974729] focus:ring-2 focus:ring-[#974729]/20 text-sm leading-relaxed text-[#24150F] placeholder:text-[#817470]/60 resize-none transition-all"
                  disabled={isLoading}
                />
              </div>

              {errorMessage && (
                <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <div className="flex-1 leading-relaxed">
                    <strong>Đã xảy ra lỗi:</strong> {errorMessage}
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between pt-1">
                <span className="text-xs text-[#817470]">
                  Gửi JSON an toàn qua Backend Proxy
                </span>

                <button
                  type="submit"
                  disabled={isLoading || !prompt.trim()}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#974729] hover:bg-[#803a1f] disabled:opacity-50 text-white font-bold text-sm shadow-md shadow-[#974729]/20 transition-all cursor-pointer"
                >
                  {isLoading ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Đang xử lý (n8n)...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Gửi Cho Agent</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Integration Status Card */}
          <div className="bg-[#EFEEEA]/60 rounded-2xl p-5 border border-[#E3E2DF] text-xs space-y-3">
            <h4 className="font-bold text-[#24150F] flex items-center justify-between">
              <span>Kiến Trúc & Bảo Mật</span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px]">Đạt chuẩn</span>
            </h4>
            <ul className="space-y-1.5 text-[#4F4541] list-disc list-inside">
              <li>Webhook n8n được bảo vệ tại <code>server.ts</code> (không lộ client).</li>
              <li>Kiểm tra quyền quản trị theo danh sách email hệ thống.</li>
              <li>Tự động bọc cấu trúc JSON <code>{`{"message": "..."}`}</code>.</li>
              <li>Xử lý timeout 60 giây và hiển thị chính xác trường <code>output</code>.</li>
            </ul>
          </div>
        </div>

        {/* Right: Output Display */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white rounded-3xl p-6 md:p-8 border border-[#E3E2DF] shadow-sm flex flex-col min-h-[520px]">
            <div className="flex items-center justify-between border-b border-[#E3E2DF] pb-4 mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center border border-emerald-200">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-[#24150F]">
                    Phản Hồi Từ AI Marketing Agent
                  </h3>
                  <p className="text-xs text-[#817470]">
                    Trường <code>output</code> được định dạng chuẩn Tiếng Việt
                  </p>
                </div>
              </div>

              {output && (
                <button
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-gray-200 hover:bg-[#FAF9F5] text-xs font-semibold text-[#24150F] transition-all cursor-pointer"
                  title="Sao chép nội dung"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span className="text-emerald-700">Đã sao chép</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-[#817470]" />
                      <span>Sao chép</span>
                    </>
                  )}
                </button>
              )}
            </div>

            {/* Response Content Box */}
            <div className="flex-1 overflow-y-auto">
              {isLoading ? (
                <div className="h-full flex flex-col items-center justify-center py-20 text-center space-y-4 text-[#817470]">
                  <div className="w-12 h-12 rounded-full border-4 border-[#974729]/20 border-t-[#974729] animate-spin" />
                  <div className="space-y-1">
                    <p className="font-bold text-[#24150F] text-sm">
                      AI Marketing Agent đang tổng hợp qua 7 Marketing Skills...
                    </p>
                    <p className="text-xs text-[#817470] max-w-sm mx-auto">
                      Đang xử lý kịch bản, cấu trúc thông điệp và tối ưu văn phong cứu trợ động vật.
                    </p>
                  </div>
                </div>
              ) : output ? (
                <div className="bg-[#FAF9F5] p-6 md:p-8 rounded-2xl border border-[#E3E2DF] text-[#24150F] selection:bg-[#974729]/20">
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    components={{
                      h1: ({ node, ...props }) => (
                        <h1 className="text-xl md:text-2xl font-extrabold text-[#24150F] mt-6 mb-3 pb-2 border-b border-[#E3E2DF] first:mt-0 tracking-tight" {...props} />
                      ),
                      h2: ({ node, ...props }) => (
                        <h2 className="text-lg md:text-xl font-bold text-[#24150F] mt-5 mb-2.5 flex items-center gap-2 first:mt-0" {...props} />
                      ),
                      h3: ({ node, ...props }) => (
                        <h3 className="text-base font-bold text-[#974729] mt-4 mb-2 first:mt-0" {...props} />
                      ),
                      h4: ({ node, ...props }) => (
                        <h4 className="text-sm font-bold text-[#24150F] mt-3 mb-1.5" {...props} />
                      ),
                      p: ({ node, ...props }) => (
                        <p className="text-sm text-[#382b26] leading-relaxed mb-3 last:mb-0" {...props} />
                      ),
                      strong: ({ node, ...props }) => (
                        <strong className="font-bold text-[#24150F]" {...props} />
                      ),
                      em: ({ node, ...props }) => (
                        <em className="italic text-[#4F4541]" {...props} />
                      ),
                      ul: ({ node, ...props }) => (
                        <ul className="list-disc list-outside ml-5 mb-3.5 space-y-1.5 text-sm text-[#382b26] marker:text-[#974729]" {...props} />
                      ),
                      ol: ({ node, ...props }) => (
                        <ol className="list-decimal list-outside ml-5 mb-3.5 space-y-1.5 text-sm text-[#382b26] marker:font-bold marker:text-[#974729]" {...props} />
                      ),
                      li: ({ node, ...props }) => (
                        <li className="leading-relaxed pl-1" {...props} />
                      ),
                      blockquote: ({ node, ...props }) => (
                        <blockquote className="border-l-4 border-[#974729] bg-white/70 pl-4 py-2.5 pr-3 my-3.5 rounded-r-xl italic text-sm text-[#4F4541] shadow-xs" {...props} />
                      ),
                      hr: ({ node, ...props }) => (
                        <hr className="my-5 border-[#E3E2DF]" {...props} />
                      ),
                      table: ({ node, ...props }) => (
                        <div className="overflow-x-auto my-4 rounded-xl border border-[#E3E2DF] shadow-xs">
                          <table className="w-full text-left text-xs border-collapse bg-white" {...props} />
                        </div>
                      ),
                      thead: ({ node, ...props }) => (
                        <thead className="bg-[#EFEEEA] border-b border-[#E3E2DF] text-[#24150F] font-bold uppercase tracking-wider" {...props} />
                      ),
                      th: ({ node, ...props }) => (
                        <th className="px-4 py-3 font-extrabold text-[#24150F] border-r border-[#E3E2DF] last:border-r-0" {...props} />
                      ),
                      tbody: ({ node, ...props }) => (
                        <tbody className="divide-y divide-[#E3E2DF]" {...props} />
                      ),
                      tr: ({ node, ...props }) => (
                        <tr className="hover:bg-[#FAF9F5] transition-colors" {...props} />
                      ),
                      td: ({ node, ...props }) => (
                        <td className="px-4 py-2.5 text-[#382b26] border-r border-[#E3E2DF] last:border-r-0 leading-relaxed align-top" {...props} />
                      ),
                      code: ({ node, className, children, ...props }: any) => {
                        const isInline = !className;
                        return isInline ? (
                          <code className="px-1.5 py-0.5 rounded-md bg-[#EFEEEA] text-[#974729] font-mono text-[12px] font-semibold" {...props}>
                            {children}
                          </code>
                        ) : (
                          <div className="my-3 overflow-x-auto rounded-xl bg-[#24150F] text-[#FAF9F5] p-4 text-xs font-mono leading-relaxed">
                            <code className={className} {...props}>
                              {children}
                            </code>
                          </div>
                        );
                      },
                      a: ({ node, ...props }) => (
                        <a className="text-[#974729] font-bold underline hover:text-[#803a1f] transition-colors" target="_blank" rel="noopener noreferrer" {...props} />
                      ),
                    }}
                  >
                    {output}
                  </ReactMarkdown>
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center py-24 text-center space-y-3 text-[#817470]">
                  <Bot className="w-12 h-12 text-[#817470]/40" />
                  <p className="font-semibold text-sm text-[#4F4541]">
                    Chưa có phản hồi nào
                  </p>
                  <p className="text-xs max-w-sm text-[#817470]">
                    Hãy chọn một mẫu nhanh ở trên hoặc gõ yêu cầu chiến dịch truyền thông vào khung bên trái để bắt đầu.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
