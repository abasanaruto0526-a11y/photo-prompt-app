import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextRequest, NextResponse } from "next/server";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function POST(req: NextRequest) {
  const { transcript } = await req.json();

  if (!transcript || transcript.trim() === "") {
    return NextResponse.json({ error: "文字起こしを入力してください" }, { status: 400 });
  }

  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

  const prompt = `以下の文字起こしテキストを読み、その内容・雰囲気・テーマに合った写真・画像生成用のプロンプトを英語で8つ作成してください。

各プロンプトは：
- 具体的な被写体、構図、光、雰囲気を含む
- 写真・画像生成AIに使える詳細な描写
- 50〜100語程度の英文

以下の形式で出力してください（他のテキストは一切含めないでください）：
1. [プロンプト1]
2. [プロンプト2]
3. [プロンプト3]
4. [プロンプト4]
5. [プロンプト5]
6. [プロンプト6]
7. [プロンプト7]
8. [プロンプト8]

文字起こし：
${transcript}`;

  const result = await model.generateContent(prompt);
  const text = result.response.text();

  const prompts = text
    .split(/\n/)
    .map((line) => line.replace(/^\d+\.\s*/, "").trim())
    .filter((line) => line.length > 0)
    .slice(0, 8);

  return NextResponse.json({ prompts });
}
