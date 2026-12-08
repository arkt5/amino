ALTER TABLE "chats" ALTER COLUMN "name" SET DEFAULT '';--> statement-breakpoint
ALTER TABLE "chats" ALTER COLUMN "name" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "chats" ALTER COLUMN "bio" SET DEFAULT '';--> statement-breakpoint
ALTER TABLE "chats" ALTER COLUMN "bio" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "chats" ALTER COLUMN "icon_url" SET DEFAULT '';--> statement-breakpoint
ALTER TABLE "chats" ALTER COLUMN "icon_url" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "chats" ALTER COLUMN "cover_url" SET DEFAULT '';--> statement-breakpoint
ALTER TABLE "chats" ALTER COLUMN "cover_url" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "chats" ALTER COLUMN "last_message_at" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "chats" ALTER COLUMN "last_message_text" SET DEFAULT '';--> statement-breakpoint
ALTER TABLE "chats" ALTER COLUMN "last_message_text" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "messages" ALTER COLUMN "text" SET DEFAULT '';--> statement-breakpoint
ALTER TABLE "messages" ALTER COLUMN "text" SET NOT NULL;