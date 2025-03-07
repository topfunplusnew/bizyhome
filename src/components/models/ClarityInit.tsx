"use client";
import { useEffect } from 'react';
import Clarity from '@microsoft/clarity';

const projectId = "qjglf0634g"; 

export default function ClarityInit() {
  
  useEffect(() => {
    Clarity.init(projectId);
  }, []);

  return null;
}