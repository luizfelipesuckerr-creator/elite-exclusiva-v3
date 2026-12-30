// Cadastra uma pessoa na equipe (ou muda o papel de quem já existe) e gera o link para criar a senha.
// Uso: npm run admin:create -- email@exemplo.com "Nome" owner|editor
import { createClient } from "@supabase/supabase-js";

const [email, name, role = "editor"] = process.argv.slice(2);
if (!email?.includes("@") || !name || !["owner", "editor"].includes(role)) {
  console.error('Uso: npm run admin:create -- email@exemplo.com "Nome" owner|editor');
  process.exit(1);
}
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SECRET_KEY, { auth: { persistSession: false } });

const created = await db.auth.admin.createUser({ email, email_confirm: true });
if (created.error && created.error.code !== "email_exists") throw created.error;
const link = await db.auth.admin.generateLink({ type: "recovery", email });
if (link.error) throw link.error;
const { error } = await db.from("admin_users").upsert({ user_id: link.data.user.id, name, role });
if (error) throw error;

const site = process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
console.log(`\n${name} agora faz parte da equipe (${role}).`);
console.log("Envie este link só para essa pessoa. Ele expira em 1 hora e serve uma única vez:\n");
console.log(`${site}/admin/redefinir-senha?token_hash=${link.data.properties.hashed_token}\n`);
