import pickle

# Card database with URLs and prices
database = {
    'pikachu': ["https://www.ebay.com/p/19043376217?iid=326807455762", 2.34],
    "charizard": ["https://www.ebay.com/itm/257102224095?chn=ps&_trkparms=ispr%3D1&amdata=enc%3A1UcjSAsvmQPSvTIp7dgGv4w10&norover=1&mkevt=1&mkrid=711-166974-028196-7&mkcid=2&mkscid=101&itemid=257102224095&targetid=325425753764&device=c&mktype=pla&googleloc=9033309&poi=&campaignid=23148047657&mkgroupid=189820828969&rlsatarget=pla-325425753764&abcId=10480947&merchantid=5351171682&geoid=9033309&gad_source=1&gad_campaignid=23148047657&gbraid=0AAAAAD_QDh-L9RMgCzTlnHxOAR81QHHcL&gclid=Cj0KCQjw9czHBhCyARIsAFZlN8STjfGHk4OHTEHfl7uMswHZCcPM3QTpi01hQuWXXdsFOYlvW6mkBCEaAoSREALw_wcB", 300],
    "butterfree": ["https://www.ebay.com/itm/297566425102?_skw=butterfree+pokemon+card&epid=21075918091&itmmeta=01K7WV7M96G6P8ER9667WX5DVV&hash=item454857500e:g:87UAAeSwJDJorO9n&itmprp=enc%3AAQAKAAAA8FkggFvd1GGDu0w3yXCmi1dQjLx9Ce8F4EyYquWNGSPkF%2BE3Zfwj6aBxc3%2FiRvw6JQVGEmPIpII9ifzavqjclPuAvtFoR8LasfZ0QrgyAWhGrZ3LOxvYLNasitKCBQ1nfPoZ2CNOhDcmFHEbpkDysHJCttd60V7e44DBn0IUTpu%2BZhFlMprfbA9tbdPCu3a4ydBIvpdsCoxH26DfHJ1f3MF9wrA3NS5QOJA7UL7w8cJLa3t3lhEEw4uI72KXNlhYwh8pH4zbTteBCOJCdmQLaOp0GmFZIyQfeSKumiMywQp03SWcyNPkjvEVTPuIenENoQ%3D%3D%7Ctkp%3ABFBM4MSem79m", 1.24],
    "bulbasaur": ["https://www.ebay.com/itm/397150563039?_skw=bulbasaur+pokemon+card&epid=13043374301&itmmeta=01K7WVD2YSN83YCT2P0SQ6AX9B&hash=item5c7804aadf:g:OrkAAeSw7F5o65Bw&itmprp=enc%3AAQAKAAAA0FkggFvd1GGDu0w3yXCmi1e%2BCP0oHMSHCtBZZa3OraFu5cG%2BBq1Z3XqANuqof%2FppyRPMF2lAYStnbjFyDWXSHArdcmUQuzXONwj1BQhgZaApw%2BjX68yWq1FxB5TreEQ4%2FZGHLZTo4zrUug1TW7%2FTnj2qC5pTf7yYmXTlFSOjLC0PJw9ws2skoOeomDd%2F6WOkgWOnnhFzRLv9jz22G%2FVlrEiyuSeKXeh3ymJ4TsJI96ctoR6cPQ%2BN02kSfYd%2BEMHrNAHqOjWhL2d%2FAP1a72HPYYY%3D%7Ctkp%3ABk9SR8KvtJu_Zg", 100],
    "cubone": ["https://www.ebay.com/itm/157168398078?_skw=cubone+pokemon+card&epid=14043372131&itmmeta=01K7WVF48EKRAFHZS27YR17G6K&hash=item2497f76efe:g:aY0AAeSwcPhokPEx&itmprp=enc%3AAQAKAAAA8FkggFvd1GGDu0w3yXCmi1cSnjx%2BYrqR9ejvSy6MrngdOutF77AIW4UcsmiTkxunWj%2FgIQ0MmfqS8qHZZ5ewi0w4dyscHC9dxp9LYduSOzDQhgyXLWnXKhL7XyZHexF3SzM69Qmq9nsFzDOAP21juqt95yyvjyT%2BayRyrtFBXXVa3%2FluALlyjjDcr1kIdq52cCXLxX8dq9F8l9nuCqhybbQkHUtBkTzjFRpZsReuvhHn%2F%2BbqBEiMQ83a3as4r4TBIHsVeRHSArd9n%2B0heuTjbt7tUR9MrdTvVFolEK0MEC%2BSLFWlVJIBw8evGWrxGD6ebQ%3D%3D%7Ctkp%3ABk9SR6rEvJu_Zg", 1.49],
    "flareon": ["https://www.ebay.com/itm/187150109292?_skw=firefox+pokemon+card&itmmeta=01K7WVH0QEE69WP2J3DQPDM99Z&hash=item2b93040a6c:g:g5kAAOSwTtxnpnW-&itmprp=enc%3AAQAKAAAA8FkggFvd1GGDu0w3yXCmi1e4NdFiMGN2mRtYVTcvXUnVmuj%2Bf34jTa5b8L7IJ128PlUoF83GbkFOXuOkNWW6xy36QNy9GsrRHGg4xJOISemd7lQ%2FwquCeE%2BJEVhUT909zbQfFe2qBQdxY0Gg15e4SfYlUBhzG9Dd8%2FTNzkF1HzFCGPc9%2BQmgMeMJIyeBiJ165ZVeWbxh1BdwGcOSNHcMUHvluOoV39%2BkOv3gmFhd%2Bvj%2FG9R0fN0WR4KskwfPF3idyQC4lwKo4An734iitMtWQhAXgdWzWY4WO%2BV%2FX1O4I9TNE3MzWbHPAtlEi%2Bb9DmQbGg%3D%3D%7Ctkp%3ABFBM5ovEm79m", 160],
    "glaceon": ["https://www.ebay.com/itm/176050065465?_skw=glaceon+ex+pokemon+card&epid=13043374592&itmmeta=01K7XVF7MCY1H8363A7XQTDZRP&hash=item28fd66d039:g:SO8AAOSwqHVlXnf3&itmprp=enc%3AAQAKAAAA8FkggFvd1GGDu0w3yXCmi1cYXWDMPxVwh7w6TevEy%2BAKmRqeBdSheaKLh49eKvEjMh8PkytK95O3mcFgJxk9npIovAUiiZ3tDG%2BMoRCTPNh0ChUbKxk0yQMWIQM%2Fg4cQCGcm2OznMEr3jiLNSjmoxyPy10qnlMeLYAEA8RyD7nbrsx%2F6f%2B7iktodY0OISdSHlEO%2FuP3YIjy184um%2FzUL47pU20kBIleHq4XRW9i%2BDGPy876iTpzvpjK0BwipvAB4YX0iBCPf%2B46MNvPc%2F3qkVTKoVW9daXjmIeq%2Ff0%2BDEe6CLMf6xrab5P3zugFezTIIxQ%3D%3D%7Ctkp%3ABFBMvPq8u79m", 25],
}

# User's card collection
userCollection = ['pikachu']

def save_pkl(obj, filename):
    """Save object to pickle file with error handling."""
    try:
        with open(filename, "wb") as file:
            pickle.dump(obj, file)
        print(f"Successfully saved {filename}")
    except Exception as e:
        print(f"Error saving {filename}: {e}")

# Save both files
save_pkl(database, "siteRefs.pkl")
save_pkl(userCollection, "userCollection.pkl")
print('All done!')

import pickle
pklPath = "siteRefs.pkl"
def savePkl(obj):
    with open(pklPath, "wb") as file:
        pickle.dump(obj, file)

savePkl(database)
print('done')


userCollection = {"collection":['pikachu'], "wishlist":[], "budget":100, "wishListCost":0}
import pickle
pklPath = "userCollection.pkl"
def savePkl(obj):
    with open(pklPath, "wb") as file:
        pickle.dump(obj, file)

savePkl(userCollection)
print('done')