package com.fenglin.springboottest.controller;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.fenglin.springboottest.common.Result;
import com.fenglin.springboottest.config.MetaConst;
import com.fenglin.springboottest.entity.EventInfo;
import com.fenglin.springboottest.entity.StatItem;
import com.fenglin.springboottest.service.EventInfoService;
import com.fenglin.springboottest.service.StatItemService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/** 赛事总览：赛事信息 + 头条数据条 + 地图池 + 雷达维度定义 */
@RestController
@RequestMapping("/api/event")
public class EventController {

    private final EventInfoService eventInfoService;
    private final StatItemService statItemService;

    public EventController(EventInfoService eventInfoService, StatItemService statItemService) {
        this.eventInfoService = eventInfoService;
        this.statItemService = statItemService;
    }

    @GetMapping
    public Result<Map<String, Object>> event() {
        EventInfo info = eventInfoService.getById(1);
        List<StatItem> items = statItemService.list(new QueryWrapper<StatItem>().orderByAsc("sort"));

        Map<String, Object> event = new HashMap<>();
        if (info != null) {
            event.put("name", info.getName());
            event.put("en", info.getEn());
            event.put("tier", info.getTier());
            event.put("location", info.getLocation());
            event.put("date", info.getDateRange());
            event.put("prize", info.getPrize());
            event.put("format", info.getFormat());
            event.put("champion", info.getChampion());
            event.put("peak", info.getPeak());
        }
        // 头条数据条保持前端约定的 [数值, 说明] 二元组结构
        List<List<String>> stats = items.stream()
                .map(s -> List.of(s.getValue(), s.getLabel()))
                .collect(Collectors.toList());

        Map<String, Object> data = new HashMap<>();
        data.put("event", event);
        data.put("stats", stats);
        data.put("mapPool", MetaConst.MAP_POOL);
        data.put("metricKeys", MetaConst.METRIC_KEYS);
        return Result.ok(data);
    }
}
