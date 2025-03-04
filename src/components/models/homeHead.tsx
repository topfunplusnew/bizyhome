"use client";
import Image from "next/image";
import { useRouter } from 'next/navigation';
import logo from '@/assets/images/logo.png';
// import {
//   Popover,
//   PopoverContent,
//   PopoverTrigger,
// } from "@/components/ui/popover"
import { Button } from "@/components/ui/button"
import Cookies from 'js-cookie'

export default function HomeFoot() {
  const router = useRouter();

  // const openOAuthPopup = async (setKey: (key: string) => void) => {
  const openOAuthPopup = async () => {
    const clientId = 'SFaJLLq0y6CAMoyDm81aMu'
    const ACCOUNT_ENDPOINT = 'https://account.siliconflow.cn'
    const authUrl = `${ACCOUNT_ENDPOINT}/oauth?client_id=${clientId}`
    const popup = window.open(authUrl, 'oauthPopup', 'width=600,height=600')
    window.addEventListener('message', event => {
      if (event.data.length > 0 && event.data[0]['secretKey'] !== undefined) {
        // setKey(event.data[0]['secretKey'])
        console.log(event.data[0]['secretKey'])
        Cookies.set('auth_token', event.data[0]['secretKey'], {
          expires: 7,
        })
        if (popup) {
          popup.close()
        }
      }
    })
  }

  return (
    <div className="h-16 px-5 flex w-full justify-between items-center border-b border-gray-800">
      <h1>
        <Image aria-hidden src={logo} alt="" width={96} height={28} />
      </h1>
      <ul className="flex gap-8">
        <li className="cursor-pointer" onClick={() => router.push('/')}>首页</li>
        <li className="cursor-pointer" onClick={() => router.push('/community')}>
          社区
          {/* <Popover>
            <PopoverTrigger>社区</PopoverTrigger>
            <PopoverContent>Place content for the popover here.</PopoverContent>
          </Popover> */}
        </li>
        <li className="cursor-pointer">价格</li>
        <li className="cursor-pointer">文档</li>
      </ul>
      <div className="flex items-center gap-8">
        <span><svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24"><path fill="currentColor" d="M10 21h4c0 1.1-.9 2-2 2s-2-.9-2-2m11-2v1H3v-1l2-2v-6c0-3.1 2-5.8 5-6.7V4c0-1.1.9-2 2-2s2 .9 2 2v.3c3 .9 5 3.6 5 6.7v6zm-4-8c0-2.8-2.2-5-5-5s-5 2.2-5 5v7h10z" /></svg></span>
        <Button onClick={openOAuthPopup}>login</Button>
      </div>
    </div>
  );
}