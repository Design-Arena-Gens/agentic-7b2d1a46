import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { description, scriptType } = await request.json();

    if (!description) {
      return NextResponse.json(
        { error: 'Description is required' },
        { status: 400 }
      );
    }

    const apiKey = process.env.ANTHROPIC_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: 'API key not configured' },
        { status: 500 }
      );
    }

    const scriptTypeInfo: Record<string, { shebang: string; ext: string; name: string }> = {
      bash: { shebang: '#!/bin/bash', ext: 'sh', name: 'Bash' },
      python: { shebang: '#!/usr/bin/env python3', ext: 'py', name: 'Python' },
      javascript: { shebang: '#!/usr/bin/env node', ext: 'js', name: 'JavaScript (Node.js)' },
      powershell: { shebang: '', ext: 'ps1', name: 'PowerShell' },
    };

    const info = scriptTypeInfo[scriptType] || scriptTypeInfo.bash;

    const prompt = `You are an expert script developer. Generate a complete, production-ready ${info.name} script based on the following description:

${description}

Requirements:
1. Include proper shebang line (if applicable)
2. Add comprehensive error handling
3. Include helpful comments explaining key sections
4. Follow best practices for ${info.name}
5. Make the script robust and safe to use
6. Include input validation where appropriate
7. Return ONLY the script code, no explanations before or after

Generate the complete script now:`;

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 4096,
        messages: [
          {
            role: 'user',
            content: prompt,
          },
        ],
      }),
    });

    if (!response.ok) {
      throw new Error('Failed to generate script from AI');
    }

    const data = await response.json();
    const script = data.content[0].text;

    return NextResponse.json({ script });
  } catch (error) {
    console.error('Error generating script:', error);
    return NextResponse.json(
      { error: 'Failed to generate script' },
      { status: 500 }
    );
  }
}
