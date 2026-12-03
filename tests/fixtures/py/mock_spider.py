"""本地测试用 TVBox 风格 Python 源（无外网依赖）"""
import json


class Spider(object):
    def __init__(self):
        self.inited = False
        self.extend = ""

    def init(self, extend=""):
        self.inited = True
        self.extend = extend or ""

    def homeContent(self, filter=False):
        return {"class": [{"type_id": "1", "type_name": "电影"},
                          {"type_id": "2", "type_name": "剧集"}]}

    def categoryContent(self, tid, pg, filter=False, extend={}):
        if not self.inited:
            raise RuntimeError("init 未被调用")
        pg = int(pg)
        return {"page": pg, "pagecount": 3, "limit": 20, "total": 60,
                "list": [{"vod_id": "%s-%d-%d" % (tid, pg, i), "vod_name": "片名%d" % i,
                          "vod_pic": "https://img.example.com/%d.jpg" % i,
                          "vod_remarks": "更新至%02d" % i} for i in range(3)]}

    def searchContent(self, key, quick=False, pg="1"):
        return {"list": [{"vod_id": "s1", "vod_name": key + " 结果", "vod_pic": ""}]}

    def detailContent(self, ids):
        vid = ids[0]
        return {"list": [{
            "vod_id": vid, "vod_name": "详情 " + vid, "vod_pic": "https://img.example.com/d.jpg",
            "vod_content": "<p>简介</p>",
            "vod_play_from": "线路A$$$线路B",
            "vod_play_url": "第1集$https://v.example.com/1.m3u8#第2集$https://v.example.com/2.m3u8$$$第1集$https://v2.example.com/1.m3u8",
        }]}

    def playerContent(self, flag, id, vipFlags=None):
        return {"parse": 0, "url": id, "header": {"Referer": "https://example.com/"}}
