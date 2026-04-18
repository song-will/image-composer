import { useState, useCallback } from 'react';

// 每行文案独立参数
export interface TextLineParams {
  content: string;
  fontSize: number;
  textColor: string;
  strokeColor: string;
  strokeWidth: number;
  rotation: number;
  lineMargin: number;
  shadowColor: string;
  shadowBlur: number;
  shadowOffsetX: number;
  shadowOffsetY: number;
}

// 全局参数
export interface GlobalParams {
  positionX: number;
  positionY: number;
  fontFamily: string;
}

// 应用状态
export interface ComposerState {
  imagePath: string;
  textLines: TextLineParams[];
  globalParams: GlobalParams;
}

// 默认值
const defaultTextLine: TextLineParams = {
  content: '',
  fontSize: 48,
  textColor: '#FFFFFF',
  strokeColor: '#000000',
  strokeWidth: 2,
  rotation: 0,
  lineMargin: 10,
  shadowColor: '#000000',
  shadowBlur: 0,
  shadowOffsetX: 0,
  shadowOffsetY: 0,
};

const defaultGlobalParams: GlobalParams = {
  positionX: 500,
  positionY: 500,
  fontFamily: 'Source Han Sans SC',
};

export function useImageComposer() {
  const [state, setState] = useState<ComposerState>({
    imagePath: '',
    textLines: [{ ...defaultTextLine }],
    globalParams: { ...defaultGlobalParams },
  });

  const setImagePath = useCallback((path: string) => {
    setState((prev) => ({ ...prev, imagePath: path }));
  }, []);

  // 设置多行文案
  const setTextLines = useCallback((lines: TextLineParams[]) => {
    setState((prev) => ({ ...prev, textLines: lines }));
  }, []);

  // 更新单行参数
  const updateTextLine = useCallback((index: number, params: Partial<TextLineParams>) => {
    setState((prev) => {
      const newLines = [...prev.textLines];
      newLines[index] = { ...newLines[index], ...params };
      return { ...prev, textLines: newLines };
    });
  }, []);

  // 添加一行
  const addTextLine = useCallback(() => {
    setState((prev) => ({
      ...prev,
      textLines: [...prev.textLines, { ...defaultTextLine }],
    }));
  }, []);

  // 删除一行
  const removeTextLine = useCallback((index: number) => {
    setState((prev) => ({
      ...prev,
      textLines: prev.textLines.filter((_, i) => i !== index),
    }));
  }, []);

  // 设置全局参数
  const setGlobalParams = useCallback((params: GlobalParams) => {
    setState((prev) => ({ ...prev, globalParams: params }));
  }, []);

  // 更新全局参数
  const updateGlobalParam = useCallback(<K extends keyof GlobalParams>(
    key: K,
    value: GlobalParams[K]
  ) => {
    setState((prev) => ({
      ...prev,
      globalParams: { ...prev.globalParams, [key]: value },
    }));
  }, []);

  return {
    state,
    setImagePath,
    setTextLines,
    updateTextLine,
    addTextLine,
    removeTextLine,
    setGlobalParams,
    updateGlobalParam,
  };
}