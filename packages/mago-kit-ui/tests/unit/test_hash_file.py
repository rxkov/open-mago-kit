from forensics.hash_file import hash_file


def test_hash_file(tmp_path):
    p=tmp_path/'a.txt'
    p.write_text('hello')
    res=hash_file(p)
    assert res['hashes']['md5'] == '5d41402abc4b2a76b9719d911017c592'
