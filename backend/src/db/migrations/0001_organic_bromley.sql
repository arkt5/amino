ALTER TABLE "communities" ADD COLUMN "name_lower" text NOT NULL;--> statement-breakpoint
ALTER TABLE "communities" ADD COLUMN "type_id" text NOT NULL;--> statement-breakpoint
ALTER TABLE "communities" ADD COLUMN "description" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "communities" ADD COLUMN "rules" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "communities" ADD COLUMN "language" text NOT NULL;--> statement-breakpoint
ALTER TABLE "community_memberships" ADD COLUMN "nickname" text;--> statement-breakpoint
ALTER TABLE "community_memberships" ADD COLUMN "avatar_url" text;--> statement-breakpoint
ALTER TABLE "community_memberships" ADD COLUMN "banner_url" text;--> statement-breakpoint
ALTER TABLE "community_memberships" ADD COLUMN "bio" text;--> statement-breakpoint
ALTER TABLE "community_memberships" ADD COLUMN "popularity" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "communities_name_lower_idx" ON "communities" USING btree ("name_lower");--> statement-breakpoint
ALTER TABLE "communities" DROP COLUMN IF EXISTS "bio";