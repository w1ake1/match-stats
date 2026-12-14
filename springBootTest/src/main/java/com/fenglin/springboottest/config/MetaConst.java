package com.fenglin.springboottest.config;

import java.util.List;

/** 静态定义元数据（地图池、六维雷达定义），不随业务数据变化 */
public final class MetaConst {

    private MetaConst() {
    }

    /** 地图池（新加坡 Major 启用 Cache；Overpass 仍在池内但淘汰赛未被选用） */
    public static final List<String> MAP_POOL =
            List.of("Ancient", "Anubis", "Cache", "Dust2", "Inferno", "Mirage", "Nuke", "Overpass");

    /** 六维雷达定义：[key, 中文名] */
    public static final List<List<String>> METRIC_KEYS = List.of(
            List.of("impact", "战局影响力"),
            List.of("damage", "场伤"),
            List.of("entry", "突破"),
            List.of("sniper", "狙击"),
            List.of("utility", "道具"),
            List.of("clutch", "残局")
    );
}
