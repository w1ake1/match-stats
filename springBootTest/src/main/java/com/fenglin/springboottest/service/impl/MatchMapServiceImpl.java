package com.fenglin.springboottest.service.impl;

import com.fenglin.springboottest.entity.MatchMap;
import com.fenglin.springboottest.mapper.MatchMapMapper;
import com.fenglin.springboottest.service.MatchMapService;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import org.springframework.stereotype.Service;

@Service
public class MatchMapServiceImpl extends ServiceImpl<MatchMapMapper, MatchMap> implements MatchMapService {
}
