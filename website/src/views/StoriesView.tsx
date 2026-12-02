import React, { useState } from 'react';
import { Story } from '../types';
import { Heart, Sparkles, Quote, Calendar, Share2, PlusCircle, CheckCircle2 } from 'lucide-react';

interface StoriesViewProps {
  stories: Story[];
  onAddStory: (story: Story) => void;
}

export const StoriesView: React.FC<StoriesViewProps> = ({ stories, onAddStory }) => {
  const [showShareModal, setShowShareModal] = useState(false);
  const [formData, setFormData] = useState({
    petName: '',
    adopterName: '',
    title: '',
    summary: '',
    fullStory: '',
    quote: '',
    beforeImage: '',
    afterImage: '',
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newStory: Story = {
      id: `story-${Date.now()}`,
      title: formData.title,
      petName: formData.petName,
      species: 'dog',
      adopterName: formData.adopterName,
      adoptDate: 'Vừa cập nhật',
      beforeImage: formData.beforeImage || 'https://images.unsplash.com/photo-1548767797-d8c844163c4c?auto=format&fit=crop&w=800&q=80',
      afterImage: formData.afterImage || 'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&w=800&q=80',
      summary: formData.summary || formData.title,
      fullStory: formData.fullStory,
      quote: formData.quote ? `"${formData.quote}"` : '"Yêu thương đã làm thay đổi tất cả."',
    };

    onAddStory(newStory);
    setSubmitted(true);
  };

  return (
    <div className="py-8 px-4 sm:px-6 md:px-8 max-w-[1280px] mx-auto space-y-12">
      {/* Header Banner */}
      <div className="bg-[#EFEEEA] p-8 md:p-12 rounded-[2.5rem] border border-[#E3E2DF] text-center max-w-4xl mx-auto">
        <span className="text-xs font-bold uppercase tracking-wider text-[#974729] bg-[#974729]/10 px-3.5 py-1.5 rounded-full">
          Sự thay đổi kỳ diệu
        </span>
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-[#24150F] mt-3">
          Góc Yêu Thương & Hành Trình Tái Sinh
        </h1>
        <p className="text-sm sm:text-base text-[#4F4541] mt-3 max-w-2xl mx-auto leading-relaxed">
          Mỗi bức ảnh, mỗi câu chuyện là một minh chứng rằng tình yêu thương có thể chữa lành mọi tổn thương. Hãy cùng đọc và chia sẻ câu chuyện của chính bé nhà bạn!
        </p>

        <div className="mt-6 flex justify-center">
          <button
            onClick={() => {
              setSubmitted(false);
              setShowShareModal(true);
            }}
            className="bg-[#974729] text-white px-8 py-3.5 rounded-full font-bold text-base hover:bg-[#803a1f] shadow-lg shadow-[#974729]/20 flex items-center gap-2"
          >
            <PlusCircle className="w-5 h-5" />
            <span>Kể Câu Chuyện Của Bé Nhà Bạn</span>
          </button>
        </div>
      </div>

      {/* Stories List */}
      <div className="space-y-12">
        {stories.map((story, index) => (
          <div
            key={story.id}
            className="bg-white rounded-[2.5rem] p-6 sm:p-10 border border-[#E3E2DF] card-shadow-hover flex flex-col lg:flex-row gap-8 items-center"
          >
            {/* Before / After Comparison Images */}
            <div className="w-full lg:w-[480px] shrink-0 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="relative rounded-2xl overflow-hidden h-64 bg-[#EFEEEA]">
                  <img
                    src={story.beforeImage}
                    alt="Khi mới cứu hộ"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-2 left-2 bg-black/70 text-white text-[11px] font-bold px-2.5 py-1 rounded-md">
                    Lúc mới cứu hộ 🌧️
                  </div>
                </div>

                <div className="relative rounded-2xl overflow-hidden h-64 bg-[#EFEEEA] ring-2 ring-[#974729]">
                  <img
                    src={story.afterImage}
                    alt="Hiện tại hạnh phúc"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-2 left-2 bg-[#974729] text-white text-[11px] font-bold px-2.5 py-1 rounded-md shadow">
                    Hiện tại ấm êm ✨
                  </div>
                </div>
              </div>
              <p className="text-center text-xs text-[#817470] font-medium">
                Ảnh so sánh hành trình hồi phục của {story.petName}
              </p>
            </div>

            {/* Story Text */}
            <div className="flex-1 space-y-4">
              <div className="flex items-center gap-2 text-xs font-bold text-[#974729]">
                <Calendar className="w-4 h-4" />
                <span>Nhận nuôi ngày: {story.adoptDate}</span>
                <span>•</span>
                <span>Ba mẹ nhận nuôi: {story.adopterName}</span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#24150F] leading-tight">
                {story.title}
              </h2>

              <p className="text-sm sm:text-base text-[#4F4541] leading-relaxed">
                {story.fullStory}
              </p>

              <blockquote className="bg-[#EFEEEA]/60 p-5 rounded-2xl border-l-4 border-[#974729] text-[#24150F] text-sm font-medium italic">
                {story.quote}
              </blockquote>
            </div>
          </div>
        ))}
      </div>

      {/* Share Story Modal */}
      {showShareModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in overflow-y-auto">
          <div 
            className="bg-[#FAF9F5] w-full max-w-2xl rounded-[2rem] overflow-hidden shadow-2xl border border-[#E3E2DF] my-8 relative flex flex-col max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 border-b border-[#E3E2DF] flex items-center justify-between bg-[#EFEEEA]">
              <h3 className="font-extrabold text-xl text-[#24150F]">
                Chia Sẻ Câu Chuyện Nhận Nuôi
              </h3>
              <button
                onClick={() => setShowShareModal(false)}
                className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-[#24150F]"
              >
                ✕
              </button>
            </div>

            {submitted ? (
              <div className="p-8 text-center space-y-4">
                <div className="w-16 h-16 bg-[#87977A]/20 text-[#23311B] rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-10 h-10 text-[#87977A]" />
                </div>
                <h3 className="text-2xl font-extrabold text-[#24150F]">
                  Cảm Ơn Bạn Đã Lan Tỏa Yêu Thương!
                </h3>
                <p className="text-sm text-[#4F4541] max-w-md mx-auto">
                  Câu chuyện của bạn đã được xuất bản lên Góc Yêu Thương để truyền cảm hứng cho nhiều gia đình nhận nuôi hơn.
                </p>
                <button
                  onClick={() => setShowShareModal(false)}
                  className="bg-[#974729] text-white px-8 py-3 rounded-full font-bold text-sm"
                >
                  Xem ngay
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="overflow-y-auto p-6 md:p-8 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#4F4541] mb-1">
                      Tên bé cưng *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.petName}
                      onChange={(e) => setFormData({ ...formData, petName: e.target.value })}
                      placeholder="Ví dụ: Cún Bơ, Mèo Mun..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#817470]/40 bg-white text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#4F4541] mb-1">
                      Tên của bạn / Gia đình *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.adopterName}
                      onChange={(e) => setFormData({ ...formData, adopterName: e.target.value })}
                      placeholder="Ví dụ: Gia đình chị Thùy Dung"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#817470]/40 bg-white text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#4F4541] mb-1">
                    Tiêu đề câu chuyện *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="Ví dụ: Ngày đầu tiên rụt rè và một năm ngập tràn tiếng cười..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#817470]/40 bg-white text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#4F4541] mb-1">
                    Nội dung câu chuyện *
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={formData.fullStory}
                    onChange={(e) => setFormData({ ...formData, fullStory: e.target.value })}
                    placeholder="Kể về hành trình thay đổi của bé, những kỷ niệm vui, khó khăn lúc đầu..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#817470]/40 bg-white text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#4F4541] mb-1">
                    Lời nhắn gửi / Trích dẫn ý nghĩa
                  </label>
                  <input
                    type="text"
                    value={formData.quote}
                    onChange={(e) => setFormData({ ...formData, quote: e.target.value })}
                    placeholder="Ví dụ: Đừng mua chó mèo, hãy nhận nuôi và mở lòng..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#817470]/40 bg-white text-sm"
                  />
                </div>

                <div className="pt-3 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setShowShareModal(false)}
                    className="px-5 py-2.5 rounded-full text-sm font-semibold text-[#4F4541]"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    className="bg-[#974729] text-white px-8 py-2.5 rounded-full font-bold text-sm hover:bg-[#803a1f]"
                  >
                    Đăng Câu Chuyện
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
