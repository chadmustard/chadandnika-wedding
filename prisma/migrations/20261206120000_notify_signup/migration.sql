-- Save-the-date sign-ups for RCS agent tester invites
CREATE TABLE "NotifySignup" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "testerAddedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "NotifySignup_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "NotifySignup_phone_key" ON "NotifySignup"("phone");
