ARN_EXCEPTIONS = [
    "Filed by client",
    "The client has exited",
    "GST No. Cancelled",
    "NA",
]

FORM_3B_EXCEPTIONS = [
    "Credit",
    "Challan saved",
    "Nil",
    "Filed by client",
    "The client has exited",
    "GST No. Cancelled",
    "NA",
]

ALL_QUARTERS = [
    "April to June",
    "July to September",
    "October to December",
    "January to March",
]

NAVIGATION = [
    {"name": "Dashboard", "endpoint": "dashboard.index"},
    {
        "name": "GSTR1 & Form 3B",
        "children": [
            {"name": "Add New Data", "endpoint": "gstr1.add_data"},
            {"name": "Update GSTR1 ARN", "endpoint": "gstr1.update_gstr1_arn"},
            {"name": "Update Form 3B ARN", "endpoint": "gstr1.update_form3b_arn"},
            {"name": "Search & Update", "endpoint": "gstr1.search_update"},
            {"name": "View Data", "endpoint": "gstr1.view_data"},
        ],
    },
    {
        "name": "GSTR9 & 9C",
        "children": [
            {"name": "Update ARN", "endpoint": "gstr9.update_arn"},
            {"name": "View Data", "endpoint": "gstr9.view_data"},
        ],
    },
    {
        "name": "CMP-08",
        "children": [
            {"name": "Add New Data", "endpoint": "cmp08.add_data"},
            {"name": "Update ARN", "endpoint": "cmp08.update_arn"},
            {"name": "Search & Update", "endpoint": "cmp08.search_update"},
            {"name": "View Data", "endpoint": "cmp08.view_data"},
        ],
    },
    {
        "name": "GSTR4",
        "children": [
            {"name": "Update ARN", "endpoint": "gstr4.update_arn"},
            {"name": "View Data", "endpoint": "gstr4.view_data"},
        ],
    },
]
