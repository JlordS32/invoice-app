import { dayAt, hourAt } from "@/utils/calendar";
import { clock } from "@/utils/clock";
import { settingsService } from "./settings.service";

export const dayOf = (moment: number): string =>
	dayAt(moment, settingsService.get().business.timezone);

export const currentHour = (): number =>
	hourAt(clock.now(), settingsService.get().business.timezone);

export const today = (): string => dayOf(clock.now());
