import { clientFetch } from '@/utils/clientFetch';

export const openOAuthPopup = async (setKey: (key: string) => void) => {
  let clientId = 'SFtNABXGEb5rZxogl8p3cM';
  if (location.origin == 'https://uat87.bizyair.cn') {
    clientId = 'SFa3AZe1W4bGz1HjM4xMt5';
  }
  if (location.origin == 'http://localhost:3000') {
    clientId = 'SF1RAE3KAmVBGTTHRkAL87';
  }
  if (location.origin == 'http://192.168.20.39:3000') {
    clientId = 'SFxCEfF3igUkbZcL4ZV1qp';
  }
  const ACCOUNT_ENDPOINT = 'https://account.siliconflow.cn';
  const authUrl = `${ACCOUNT_ENDPOINT}/oauth?client_id=${clientId}`;
  const popup = window.open(authUrl, 'oauthPopup', 'width=600,height=600');
  const handleMessage = (event: MessageEvent) => {
    if (event.data.data?.length > 0 && event.data.data[0]['secretKey'] !== undefined) {
      setKey(event.data.data[0]['secretKey']);
      if (popup) {
        popup.close();
      }
      window.removeEventListener('message', handleMessage);
    }
  };
  window.addEventListener('message', handleMessage);
};
export const openOAuthPopupWx = async (setKey: (key: string) => void) => {
  const res = await clientFetch('/special/x/v1/auth2?provider=wechat');
  if (res && res.code === 20000 && res.data) {
    const authUrl = res.data;
    const popup = window.open(authUrl, 'oauthPopup', 'width=600,height=600');
    const handleMessage = (event: MessageEvent) => {
      if (event.data.data?.['token'] !== undefined) {
        setKey(event.data.data['token']);
        if (popup) {
          popup.close();
        }
        window.removeEventListener('message', handleMessage);
      }
    };
    window.addEventListener('message', handleMessage);
  }
};
