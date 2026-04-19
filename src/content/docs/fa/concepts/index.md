---
title: مفاهیم اساسی
description: مفاهیم بنیادین کاوه را بیاموزید.
sidebar:
  label: نمای کلی
---

import { LinkCard, CardGrid } from "@astrojs/starlight/components";

مفاهیمی را بیاموزید که کاوه را قدرتمند می‌کنند: traces، policies، credentials و موارد دیگر.

<CardGrid>
  <LinkCard
    title="نمای کلی"
    description="کاوه چه کاری انجام می‌دهد و چرا اهمیت دارد."
    href="/fa/concepts/01-overview/"
  />
  <LinkCard
    title="سه احراز هویت"
    description="احراز هویت سرویس، کاربر و تفویض."
    href="/fa/concepts/02-the-three-auths/"
  />
  <LinkCard
    title="خط لوله سیاست"
    description="نحوه جریان درخواست‌ها از طریق ارزیابی سیاست."
    href="/fa/concepts/03-pipeline/"
  />
  <LinkCard
    title="Traces و Spans"
    description="ابزارهای مشاهده‌پذیری برای عملکردهای عامل."
    href="/fa/concepts/04-traces-and-spans/"
  />
  <LinkCard
    title="سیاست‌ها"
    description="قوانینی بنویسید تا رفتار عامل را کنترل کنید."
    href="/fa/concepts/05-policies/"
  />
  <LinkCard
    title="اعتبارات"
    description="مدیریت اسرار و کلیدهای حساب سرویس."
    href="/fa/concepts/06-credentials/"
  />
  <LinkCard
    title="اتصال‌کنندگان"
    description="ادغام با LLMها، فریم‌ورک‌ها و ابزارها."
    href="/fa/concepts/07-connectors/"
  />
  <LinkCard
    title="هزینه و بودجه"
    description="ردیابی و کنترل خرج."
    href="/fa/concepts/08-cost-and-budget/"
  />
  <LinkCard
    title="محلی‌اول"
    description="چرا کاوه روی ماشین شما اجرا می‌شود."
    href="/fa/concepts/09-local-first/"
  />
</CardGrid>
