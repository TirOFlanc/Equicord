/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { definePluginSettings } from "@api/Settings";
import { ExpandableSection } from "@components/ExpandableCard";
import { Switch } from "@components/Switch";
import { Text } from "@components/Text";
import { classNameFactory } from "@utils/css";
import { getGuildAcronym } from "@utils/discord";
import { makeRange, OptionType } from "@utils/types";
import { GuildStore, IconUtils, SortedGuildStore, useStateFromStores } from "@webpack/common";

const cl = classNameFactory("mt-");

function ServerList() {
    const { ignoredGuilds } = settings.use(["ignoredGuilds"]);
    const ignored = parseList(ignoredGuilds);
    const guildIds = useStateFromStores([SortedGuildStore], () => SortedGuildStore.getFlattenedGuildIds());
    const guilds = guildIds.map(id => GuildStore.getGuild(id)).filter(guild => guild !== undefined);

    function setTranslated(guildId: string, translated: boolean) {
        const next = new Set(ignored);
        if (translated) next.delete(guildId);
        else next.add(guildId);
        settings.store.ignoredGuilds = [...next].join(", ");
    }

    return (
        <div className={cl("servers")}>
            {guilds.map(guild => (
                <div key={guild.id} className={cl("server")}>
                    {guild.icon
                        ? <img
                            alt=""
                            className={cl("server-icon")}
                            src={IconUtils.getGuildIconURL({ id: guild.id, icon: guild.icon, canAnimate: false, size: 64 })}
                        />
                        : <div className={cl("server-icon", "server-acronym")}>{getGuildAcronym(guild)}</div>
                    }
                    <Text size="md" weight="medium" className={cl("server-name")}>{guild.name}</Text>
                    <Switch checked={!ignored.has(guild.id)} onChange={translated => setTranslated(guild.id, translated)} />
                </div>
            ))}
        </div>
    );
}

function ServerSettings() {
    const { ignoredGuilds } = settings.use(["ignoredGuilds"]);
    const excluded = parseList(ignoredGuilds).size;

    return (
        <ExpandableSection renderContent={ServerList}>
            <div className={cl("servers-header")}>
                <Text size="md" weight="semibold">Servers</Text>
                <Text size="sm" color="text-muted">
                    {excluded ? `${excluded} not translated` : "Translated in all servers"}
                </Text>
            </div>
        </ExpandableSection>
    );
}

export const settings = definePluginSettings({
    targetLanguage: {
        type: OptionType.STRING,
        description: "Target language code for translations (e.g. en, es, fr, de, ja).",
        default: "en",
    },
    excludedLanguages: {
        type: OptionType.STRING,
        description: "Language codes to exclude from translation (e.g. en, es, fr, de, ja).",
        default: "en",
    },
    confidenceRequirement: {
        type: OptionType.SLIDER,
        description: "Minimum confidence (0 to 1) required to show a translation.",
        markers: makeRange(0, 1, 0.1),
        default: 0.8,
    },
    autoTranslate: {
        type: OptionType.BOOLEAN,
        description: "Automatically translate messages as they appear.",
        default: true,
    },
    skipOwnMessages: {
        type: OptionType.BOOLEAN,
        description: "Do not translate your own messages.",
        default: true,
    },
    skipBotMessages: {
        type: OptionType.BOOLEAN,
        description: "Do not translate bot messages.",
        default: false,
    },
    ignoredGuilds: {
        type: OptionType.COMPONENT,
        default: "",
        component: ServerSettings,
    },
    ignoredChannels: {
        type: OptionType.STRING,
        description: "Comma-separated list of channel IDs to not translate in.",
        default: "",
    },
    ignoredUsers: {
        type: OptionType.STRING,
        description: "Comma-separated list of user IDs to not translate.",
        default: "",
    },
    showIndicator: {
        type: OptionType.BOOLEAN,
        description: "Append a small (translated) indicator to translated messages.",
        default: true,
    },
    showOriginal: {
        type: OptionType.SELECT,
        description: "Show the original and translated text.",
        options: [
            {
                label: "Don't show original.",
                value: "no-orig",
                default: true,
            },
            {
                label: "Show original in subtext",
                value: "orig-in-subtext",
            },
            {
                label: "Show original message, translation in subtext",
                value: "trans-in-subtext",
            },
        ]
    },
});

function parseList(value: string): Set<string> {
    return new Set(value.split(",").map(s => s.trim().toLowerCase()).filter(Boolean));
}

export function getExcludedLanguages(): Set<string> {
    return parseList(settings.store.excludedLanguages);
}

export function getIgnoredGuilds(): Set<string> {
    return parseList(settings.store.ignoredGuilds);
}

export function getIgnoredChannels(): Set<string> {
    return parseList(settings.store.ignoredChannels);
}

export function getIgnoredUsers(): Set<string> {
    return parseList(settings.store.ignoredUsers);
}
