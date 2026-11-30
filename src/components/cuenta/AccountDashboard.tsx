"use client";

import { useMemo } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";
import { site } from "@/data/site";
import { ACCOUNT_MEETING_POINT_EN, ACCOUNT_MEETING_POINT_ES } from "@/data/student-account";
import type { ProgressReport } from "@/lib/progress-reports";
import type { StudentProfile } from "@/lib/student-users";
import type { StudentTip } from "@/lib/student-tips";
import { StudentLogoutButton } from "@/components/cuenta/StudentLogoutButton";

type Lesson = {
  leadId: string;
  itemIndex: number;
  status: string;
  productTitle: string;
  date: string;
  timeSlotId: string;
  timeSlotLabel: string;
  discipline: string;
  disciplineLabel: string;
  instructorSlug: string;
  instructorName: string;
  hours: number;
  reportId: string | null;
  whatsappUrl?: string;
};

type AccountDashboardProps = {
  locale: string;
  name: string;
  profile: StudentProfile | null;
  requested: Lesson[];
  confirmed: Lesson[];
  history: Lesson[];
  reports: ProgressReport[];
  tips: StudentTip[];
  hours: number;
  badges: { id: string; label: string }[];
  meetingPoint: string;
  newLessonUrl: string;
  lastInstructorName: string;
};

function parseLessonDay(date: string): Date {
  return new Date(`${date}T12:00:00`);
}

function daysFromToday(date: string): number {
  const target = parseLessonDay(date);
  const today = new Date();
  today.setHours(12, 0, 0, 0);
  return Math.round((target.getTime() - today.getTime()) / 86_400_000);
}

function formatLessonParts(date: string, locale: string) {
  const day = parseLessonDay(date);
  const loc = locale === "en" ? "en-GB" : "es-ES";
  return {
    dayNum: String(day.getDate()),
    month: new Intl.DateTimeFormat(loc, { month: "short" }).format(day).replace(".", ""),
    weekday: new Intl.DateTimeFormat(loc, { weekday: "short" }).format(day).replace(".", ""),
    full: new Intl.DateTimeFormat(loc, {
      weekday: "long",
      day: "numeric",
      month: "long",
    }).format(day),
  };
}

function sortByDateAsc(a: Lesson, b: Lesson) {
  return a.date.localeCompare(b.date) || a.timeSlotId.localeCompare(b.timeSlotId);
}

function pickNextLesson(lessons: Lesson[]): Lesson | null {
  const sorted = [...lessons].sort(sortByDateAsc);
  return sorted.find((lesson) => daysFromToday(lesson.date) >= 0) ?? sorted[0] ?? null;
}

function initialsFromName(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const letters = parts.slice(0, 2).map((part) => part[0]?.toUpperCase() ?? "");
  return letters.join("") || "E";
}

function relativeLabel(
  date: string,
  t: ReturnType<typeof useTranslations<"account">>,
): string | null {
  const days = daysFromToday(date);
  if (days === 0) return t("today");
  if (days === 1) return t("tomorrow");
  if (days > 1 && days <= 21) return t("inDays", { days });
  if (days < 0 && days >= -21) return t("daysAgo", { days: Math.abs(days) });
  return null;
}

export function AccountDashboard({
  locale,
  name,
  profile,
  requested,
  confirmed,
  history,
  newLessonUrl,
}: AccountDashboardProps) {
  const t = useTranslations("account");
  const firstName = name.split(" ")[0] || name;
  const meetingCopy = locale === "en" ? ACCOUNT_MEETING_POINT_EN : ACCOUNT_MEETING_POINT_ES;

  const confirmedSorted = useMemo(() => [...confirmed].sort(sortByDateAsc), [confirmed]);
  const requestedSorted = useMemo(() => [...requested].sort(sortByDateAsc), [requested]);
  const historySorted = useMemo(
    () => [...history].sort((a, b) => sortByDateAsc(b, a)),
    [history],
  );
  const nextLesson = useMemo(() => pickNextLesson(confirmedSorted), [confirmedSorted]);

  return (
    <div className="container-page pb-12 pt-4 sm:pb-16 sm:pt-8 lg:pb-20">
      <header className="flex items-center gap-2.5 sm:gap-4">
        {profile?.photoURL ? (
          <Image
            src={profile.photoURL}
            alt=""
            width={56}
            height={56}
            className="h-11 w-11 shrink-0 rounded-full object-cover ring-2 ring-white shadow-sm sm:h-14 sm:w-14"
          />
        ) : (
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-hielo text-sm font-semibold text-white shadow-sm sm:h-14 sm:w-14 sm:text-lg">
            {initialsFromName(name)}
          </div>
        )}
        <div className="min-w-0 flex-1">
          <p className="eyebrow hidden sm:block">{t("areaEyebrow")}</p>
          <h1 className="truncate font-display text-[1.35rem] leading-tight text-hielo sm:text-4xl">
            {t("hello", { name: firstName })}
          </h1>
          <p className="mt-0.5 hidden truncate text-sm text-muted sm:block">{t("tabReservas")}</p>
        </div>
        <StudentLogoutButton locale={locale} />
      </header>

      {nextLesson ? (
        <NextLessonCard lesson={nextLesson} locale={locale} meetingCopy={meetingCopy} t={t} />
      ) : (
        <section className="mt-4 rounded-xl border border-dashed border-hielo/20 bg-white px-3.5 py-4 sm:mt-5 sm:rounded-2xl sm:px-5 sm:py-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-hielo">{t("nextLesson")}</p>
          <p className="mt-2 text-sm text-muted">{t("noUpcoming")}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link href="/reserva" className="btn-primary !w-auto">
              {t("bookLesson")}
            </Link>
            <a href={newLessonUrl} target="_blank" rel="noopener noreferrer" className="btn-secondary !w-auto">
              {t("whatsappTeam")}
            </a>
          </div>
        </section>
      )}

      <div className="mt-6 space-y-6 sm:mt-8 sm:space-y-8">
        <LessonGroup title={t("confirmed")} empty={t("confirmedEmpty")} count={confirmedSorted.length}>
          {confirmedSorted.map((lesson) => (
            <LessonCard
              key={`${lesson.leadId}-${lesson.itemIndex}`}
              lesson={lesson}
              locale={locale}
              meetingCopy={meetingCopy}
              t={t}
              tone="confirmed"
            />
          ))}
        </LessonGroup>
        <LessonGroup title={t("requested")} empty={t("requestedEmpty")} count={requestedSorted.length}>
          {requestedSorted.map((lesson) => (
            <LessonCard
              key={`${lesson.leadId}-${lesson.itemIndex}`}
              lesson={lesson}
              locale={locale}
              meetingCopy={meetingCopy}
              t={t}
              tone="pending"
            />
          ))}
        </LessonGroup>
        <LessonGroup title={t("history")} empty={t("historyEmpty")} count={historySorted.length}>
          {historySorted.map((lesson) => (
            <LessonCard
              key={`${lesson.leadId}-${lesson.itemIndex}`}
              lesson={lesson}
              locale={locale}
              meetingCopy={meetingCopy}
              t={t}
              tone="history"
            />
          ))}
        </LessonGroup>
      </div>
    </div>
  );
}

function DateBadge({ parts }: { parts: ReturnType<typeof formatLessonParts> }) {
  return (
    <div className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-xl bg-nieve text-center sm:h-12 sm:w-12">
      <span className="text-[0.55rem] font-semibold uppercase tracking-wider text-muted sm:text-[0.6rem]">
        {parts.month}
      </span>
      <span className="font-display text-base leading-none text-hielo sm:text-lg">{parts.dayNum}</span>
    </div>
  );
}

function StatusPill({
  pending,
  t,
}: {
  pending: boolean;
  t: ReturnType<typeof useTranslations<"account">>;
}) {
  return (
    <span
      className={`shrink-0 rounded-full px-2.5 py-1 text-[0.65rem] font-semibold uppercase tracking-wide ${
        pending ? "bg-oro/15 text-hielo" : "bg-hielo/10 text-hielo"
      }`}
    >
      {pending ? t("statusPending") : t("statusConfirmed")}
    </span>
  );
}

function NextLessonCard({
  lesson,
  locale,
  meetingCopy,
  t,
}: {
  lesson: Lesson;
  locale: string;
  meetingCopy: string;
  t: ReturnType<typeof useTranslations<"account">>;
}) {
  const parts = formatLessonParts(lesson.date, locale);
  const when = relativeLabel(lesson.date, t);

  return (
    <section className="mt-4 overflow-hidden rounded-xl border border-hielo/15 bg-hielo text-white shadow-[0_16px_40px_rgb(45_107_100_/_0.18)] sm:mt-5 sm:rounded-2xl">
      <div className="flex items-center gap-3 p-3.5 sm:grid sm:grid-cols-[auto_1fr] sm:gap-4 sm:p-5">
        <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-xl bg-white/10 text-center sm:h-[4.75rem] sm:w-[4.75rem] sm:rounded-2xl">
          <span className="text-[0.6rem] font-semibold uppercase tracking-wider text-frost sm:text-[0.65rem]">
            {parts.weekday}
          </span>
          <span className="font-display text-2xl leading-none sm:text-3xl">{parts.dayNum}</span>
          <span className="text-[0.65rem] uppercase tracking-wide text-frost sm:text-[0.7rem]">
            {parts.month}
          </span>
        </div>
        <div className="min-w-0">
          <p className="text-[0.65rem] font-semibold uppercase tracking-wider text-frost sm:text-xs">
            {t("nextLesson")}
            {when ? ` · ${when}` : ""}
          </p>
          <h2 className="mt-0.5 truncate font-display text-lg leading-tight sm:text-2xl">
            {lesson.productTitle}
          </h2>
          <p className="mt-0.5 truncate text-xs text-white/80 sm:text-sm">
            {lesson.timeSlotLabel} · {lesson.disciplineLabel}
            {lesson.instructorName ? ` · ${lesson.instructorName}` : ""}
          </p>
        </div>
      </div>
      <div className="border-t border-white/10 bg-black/10 px-3.5 py-3 sm:px-5 sm:py-4">
        <p className="text-xs text-white/90 sm:text-sm">
          <span className="font-semibold">{t("meetingPointLabel")}: </span>
          {meetingCopy}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <a
            href={site.meetingPoint.googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-hielo sm:px-4 sm:py-2 sm:text-sm"
          >
            {t("openMaps")}
          </a>
          <a
            href={`/api/cuenta/calendario/${lesson.leadId}`}
            className="rounded-full border border-white/30 px-3 py-1.5 text-xs font-semibold text-white sm:px-4 sm:py-2 sm:text-sm"
          >
            {t("addCalendar")}
          </a>
        </div>
      </div>
    </section>
  );
}

function LessonGroup({
  title,
  empty,
  count,
  children,
}: {
  title: string;
  empty: string;
  count: number;
  children: React.ReactNode;
}) {
  return (
    <section>
      <div className="mb-3 flex items-end justify-between gap-3">
        <h2 className="font-display text-xl text-hielo sm:text-2xl">{title}</h2>
        <span className="text-sm tabular-nums text-muted">{count}</span>
      </div>
      {count > 0 ? <div className="space-y-3">{children}</div> : <p className="text-sm text-muted">{empty}</p>}
    </section>
  );
}

function LessonCard({
  lesson,
  locale,
  meetingCopy,
  t,
  tone,
}: {
  lesson: Lesson;
  locale: string;
  meetingCopy: string;
  t: ReturnType<typeof useTranslations<"account">>;
  tone: "confirmed" | "pending" | "history";
}) {
  const parts = formatLessonParts(lesson.date, locale);
  const when = relativeLabel(lesson.date, t);

  return (
    <article className="rounded-xl border border-hielo/10 bg-white p-3.5 sm:rounded-2xl sm:p-5">
      <div className="flex items-start gap-3">
        <DateBadge parts={parts} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-semibold text-pizarra">{lesson.productTitle}</h3>
            {tone !== "history" ? <StatusPill pending={tone === "pending"} t={t} /> : null}
          </div>
          <p className="mt-1 text-sm text-muted">
            {parts.full}
            {when ? ` · ${when}` : ""} · {lesson.timeSlotLabel} · {lesson.disciplineLabel}
          </p>
          {lesson.instructorName ? (
            <p className="mt-1 text-sm text-hielo">
              {t("instructor")}: {lesson.instructorName}
            </p>
          ) : null}
        </div>
      </div>

      {tone === "confirmed" ? (
        <div className="mt-3 rounded-xl bg-nieve px-3 py-3 text-sm text-pizarra">{meetingCopy}</div>
      ) : null}

      <div className="mt-3 flex flex-wrap gap-2">
        {tone === "pending" && lesson.whatsappUrl ? (
          <a href={lesson.whatsappUrl} target="_blank" rel="noopener noreferrer" className="btn-primary !w-auto">
            {t("whatsappStatus")}
          </a>
        ) : null}
        {tone === "confirmed" ? (
          <>
            <a href={`/api/cuenta/calendario/${lesson.leadId}`} className="btn-secondary !w-auto">
              {t("addCalendar")}
            </a>
            <a
              href={site.meetingPoint.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border border-hielo/20 px-4 py-2 text-sm font-semibold text-hielo"
            >
              {t("openMaps")}
            </a>
          </>
        ) : null}
      </div>
    </article>
  );
}
