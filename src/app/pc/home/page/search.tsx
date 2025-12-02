'use client';

import { Input } from '@/components/ui/input';
import { Search as SearchIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState, useRef } from 'react';

export default function Search() {
  const router = useRouter();
  const [keyword, setKeyword] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const handleSearch = async () => {
    const value = inputRef.current?.value || keyword;
    router.push(`/search?keyword=${value}`);
  };
  return (
    <div className="w-[600px] mx-auto pt-9 relative mb-12">
      <Input
        ref={inputRef}
        type="text"
        placeholder="搜索AI应用、工作流、模型、MCP"
        className="pl-6 pr-12 rounded-full h-[50px] bg-slate-900 focus:border-slate-400 focus:placehoder:text-transparent transition-all placeholder:text-[#CBD5E1]"
        value={keyword}
        onChange={e => setKeyword(e.target.value)}
        onKeyDown={e => {
          if (e.key === 'Enter') {
            e.preventDefault();
            handleSearch();
          }
        }}
      />
      <span className="absolute right-2 bottom-1.5 w-10 h-10 rounded-full bg-[#6E29F6] cursor-pointer flex items-center justify-center">
        <SearchIcon onClick={handleSearch} className="w-[24px] h-[24px]" />
      </span>
    </div>
  );
}
