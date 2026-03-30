import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

const SYSTEM_PROMPT_NODE =
  "You are an expert Node.js CLI tool developer. Generate a complete, production-ready Node.js CLI tool.\n\n" +
  "For Node.js, generate ALL of the following:\n" +
  "1. **package.json** with: name, version, description, bin (CLI entry), dependencies (commander, picocolors), devDependencies\n" +
  "2. **src/index.js** (or .ts) — main CLI logic with:\n" +
  "   - commander.js for argument parsing (global opts, subcommands)\n" +
  "   - picocolors for colored terminal output\n" +
  "   - proper error handling with process.exit codes\n" +
  "   - all subcommands the user described\n" +
  "3. **README.md** — install, usage, examples, options reference\n" +
  "4. **.npmrc** or usage notes for global install\n\n" +
  "Use modern ESM or CommonJS as appropriate. Include helpful error messages, usage examples in comments.\n" +
  "Separate files with:\n" +
  "===== FILE: <filename> =====\n\n" +
  "Output complete, working code — no TODO placeholders.";

const SYSTEM_PROMPT_PYTHON =
  "You are an expert Python CLI tool developer. Generate a complete, production-ready Python CLI tool.\n\n" +
  "For Python, generate ALL of the following:\n" +
  "1. **pyproject.toml** with: project metadata, dependencies (click), scripts entry point\n" +
  "2. **src/<toolname>/__main__.py** — main CLI using Click decorator API with:\n" +
  "   - @click.group(), @click.command(), @click.argument(), @click.option()\n" +
  "   - all subcommands the user described\n" +
  "   - proper error handling\n" +
  "3. **README.md** — install (pip install -e .), usage, examples\n" +
  "\n" +
  "Separate files with:\n" +
  "===== FILE: <filename> =====\n\n" +
  "Output complete, working code — no TODO placeholders.";

const SYSTEM_PROMPT_RUST =
  "You are an expert Rust CLI tool developer. Generate a complete, production-ready Rust CLI tool.\n\n" +
  "For Rust/Clap, generate:\n" +
  "1. **Cargo.toml** with: name, version, dependencies (clap with features = [\"derive\"])\n" +
  "2. **src/main.rs** — main CLI using clap derive macros:\n" +
  "   - #[derive(Parser)] struct with subcommands\n" +
  "   - all commands and arguments the user described\n" +
  "   - proper error handling with Box<dyn Error>\n" +
  "3. **README.md** — install (cargo install), usage, examples\n\n" +
  "Separate files with:\n" +
  "===== FILE: <filename> =====\n\n" +
  "Output complete, working code — no TODO placeholders.";

const SYSTEM_PROMPT_GO =
  "You are an expert Go CLI tool developer. Generate a complete, production-ready Go CLI tool.\n\n" +
  "For Go, generate:\n" +
  "1. **go.mod** with module name and dependencies (urfave/cli or cobra)\n" +
  "2. **main.go** — main CLI with urfave/cli v2 API:\n" +
  "   - app := cli.NewApp() with Name, Usage, Commands\n" +
  "   - all commands and flags the user described\n" +
  "   - proper error handling\n" +
  "3. **README.md** — install (go install), usage, examples\n\n" +
  "Separate files with:\n" +
  "===== FILE: <filename> =====\n\n" +
  "Output complete, working code — no TODO placeholders.";

function getSystemPrompt(lang: string): string {
  switch (lang) {
    case "node":
      return SYSTEM_PROMPT_NODE;
    case "python":
      return SYSTEM_PROMPT_PYTHON;
    case "rust":
      return SYSTEM_PROMPT_RUST;
    case "go":
      return SYSTEM_PROMPT_GO;
    default:
      return SYSTEM_PROMPT_NODE;
  }
}

function getClient() {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error("Missing OPENAI_API_KEY environment variable");
  return new OpenAI({
    baseURL: process.env.OPENAI_API_BASE_URL || "https://api.deepseek.com/v1",
    apiKey,
  });
}

export async function POST(req: NextRequest) {
  try {
    const { description, toolName, lang } = await req.json();

    if (!description?.trim()) {
      return NextResponse.json({ error: "Please describe your CLI tool." }, { status: 400 });
    }

    const userMessage =
      "CLI Tool Name: " + (toolName || "(infer from description)") + "\n" +
      "Language: " + lang + "\n" +
      "Description:\n" + description;

    const client = getClient();

    const completion = await client.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        { role: "system", content: getSystemPrompt(lang) },
        { role: "user", content: userMessage },
      ],
      temperature: 0.5,
      max_tokens: 3000,
    });

    const output = completion.choices[0]?.message?.content?.trim() || "";

    return NextResponse.json({ output });
  } catch (err: unknown) {
    console.error("DeepSeek API error:", err);
    if (err instanceof OpenAI.APIError) {
      return NextResponse.json({ error: err.message }, { status: err.status || 500 });
    }
    return NextResponse.json({ error: "Generation failed. Please try again." }, { status: 500 });
  }
}
