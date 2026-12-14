package com.fenglin.springboottest.service.impl;

import com.fenglin.springboottest.entity.MapStat;
import com.fenglin.springboottest.mapper.MapStatMapper;
import com.fenglin.springboottest.service.MapStatService;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import org.springframework.stereotype.Service;

@Service
public class MapStatServiceImpl extends ServiceImpl<MapStatMapper, MapStat> implements MapStatService {
}
