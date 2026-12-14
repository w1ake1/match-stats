package com.fenglin.springboottest.service.impl;

import com.fenglin.springboottest.entity.SeriesStat;
import com.fenglin.springboottest.mapper.SeriesStatMapper;
import com.fenglin.springboottest.service.SeriesStatService;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import org.springframework.stereotype.Service;

@Service
public class SeriesStatServiceImpl extends ServiceImpl<SeriesStatMapper, SeriesStat> implements SeriesStatService {
}
