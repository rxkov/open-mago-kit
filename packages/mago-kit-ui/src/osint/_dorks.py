"""
osint._dorks — Camera dork database organized by manufacturer.
"""

CAMERA_DORKS = {
    "axis": {
        "manufacturer": "Axis Communications",
        "dorks": [
            'inurl:"/view/viewer_index.shtml"',
            'inurl:"/axis-cgi/mjpg"',
            'intitle:"Live View / - AXIS"',
            'inurl:"/view/view.shtml"',
            'intitle:"AXIS" inurl:"/view/"',
        ],
    },
    "hikvision": {
        "manufacturer": "Hikvision",
        "dorks": [
            'inurl:"/doc/page/login.asp"',
            'intitle:"DVRDVS-Webs"',
            'intitle:"DNVRS-Webs"',
            'inurl:"/ISAPI/Streaming"',
            'intitle:"Web Client" inurl:"login.asp"',
        ],
    },
    "dahua": {
        "manufacturer": "Dahua",
        "dorks": [
            'inurl:"/cgi-bin/snapshot.cgi"',
            'intitle:"Web Service" inurl:"index.asp"',
            'inurl:"/current_config/passwd"',
        ],
    },
    "generic_dvr": {
        "manufacturer": "Generic DVR/NVR",
        "dorks": [
            'intitle:"DVR Login"',
            'intitle:"NVR Login"',
            'intitle:"iVMS" inurl:"/login"',
            'intitle:"Network Video Recorder"',
            'intitle:"Digital Video Recorder"',
        ],
    },
    "generic_ipcam": {
        "manufacturer": "Generic IP Camera",
        "dorks": [
            'intitle:"Network Camera"',
            'intitle:"IP Camera" inurl:"/login"',
            'inurl:"/webcapture.jpg?command=snap"',
            'intitle:"WebCam" inurl:"/cgi-bin"',
            'inurl:"/view.htm" intitle:"camera"',
            'inurl:"/videostream.cgi"',
            'inurl:"/snapshot.cgi"',
        ],
    },
    "foscam": {
        "manufacturer": "Foscam",
        "dorks": [
            'intitle:"Foscam" inurl:"/cgi-bin"',
            'inurl:"/cgi-bin/CGIProxy.fcgi"',
        ],
    },
    "vivotek": {
        "manufacturer": "Vivotek",
        "dorks": [
            'inurl:"/cgi-bin/viewer/video.jpg"',
            'intitle:"VIVOTEK" inurl:"/video.htm"',
        ],
    },
}
